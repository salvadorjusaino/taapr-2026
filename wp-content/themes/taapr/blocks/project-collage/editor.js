/**
 * Bloque "Project Collage" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y las imágenes se guardan
 * en el atributo "items", que siempre tiene tres elementos (uno por posición del diseño):
 *   1 = horizontal (izquierda) · 2 = vertical (derecha) · 3 = horizontal grande (abajo)
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.project-collage
 *     div.project-collage__intro
 *       h2.project-collage__title   (puede ser un enlace a un post: a.project-collage__title-link)
 *       p.project-collage__tags             (una etiqueta por línea: Shift + Enter)
 *       p.project-collage__description
 *     figure.project-collage__item.project-collage__item--1 | --2 | --3
 *       div.project-collage__media > img.project-collage__image
 *       figcaption.project-collage__caption
 */
(function (wp) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, InspectorControls, MediaUpload, MediaUploadCheck, URLInput } = wp.blockEditor;
	const { Button, PanelBody, SelectControl, TextControl, ToggleControl, BaseControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	// Ruta de pattern.jpg: está junto a este editor.js. Se saca de la URL del propio script
	// (document.currentScript, o por el id que WordPress da a la etiqueta <script>, o buscándola por ruta).
	function getScriptSrc() {
		if (document.currentScript && document.currentScript.src) {
			return document.currentScript.src;
		}
		const byId = document.getElementById('media-project-collage-editor-script-js');
		if (byId && byId.src) {
			return byId.src;
		}
		const found = Array.prototype.slice.call(document.scripts).filter(function (s) {
			return s.src && s.src.indexOf('/project-collage/editor.js') > -1;
		})[0];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'pattern.jpg' : '';

	const ITEM_COUNT = 3;
	const EMPTY_ITEM = { imageId: 0, imageUrl: '', imageAlt: '', caption: '' };
	const TEXT_FORMATS = ['core/bold', 'core/italic', 'core/link'];

	console.log("🔥 ~ TEXT_FORMATS:", TEXT_FORMATS);

	registerBlockType('taapr/project-collage', {
		edit: function Edit(props) {
			// Vista previa del insertador (ver "example" en block.json): se muestra pattern.jpg tal cual
			if (props.attributes.isPreview) {
				return el(
					'div',
					useBlockProps({ className: 'is-inserter-preview' }),
					el('img', { src: PREVIEW_URL, alt: '', style: { display: 'block', width: '100%', height: 'auto' } })
				);
			}

			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps({ className: 'project-collage' });
			const level = [1, 2, 3, 4, 5, 6].indexOf(attributes.titleLevel) > -1 ? attributes.titleLevel : 2;

			// Siempre tres elementos, aunque el atributo guardado tenga menos
			const saved = attributes.items || [];
			const items = [];
			for (let i = 0; i < ITEM_COUNT; i++) {
				items.push(Object.assign({}, EMPTY_ITEM, saved[i]));
			}

			// Cambia solo un elemento y conserva los otros tal cual
			function updateItem(index, changes) {
				setAttributes({
					items: items.map(function (item, i) {
						return i === index ? Object.assign({}, item, changes) : item;
					}),
				});
			}

			function selectImage(index) {
				return function (media) {
					updateItem(index, {
						imageId: media.id,
						imageUrl: media.url,
						imageAlt: media.alt || '',
					});
				};
			}

			// Envuelve un botón con el selector de la biblioteca de medios
			function mediaUpload(item, index, renderButton) {
				return el(
					MediaUploadCheck,
					null,
					el(MediaUpload, {
						onSelect: selectImage(index),
						allowedTypes: ['image'],
						value: item.imageId || undefined,
						render: function (obj) {
							return renderButton(obj.open);
						},
					})
				);
			}

			function renderMedia(item, index) {
				// Sin imagen: marcador con el botón para elegirla
				if (!item.imageUrl) {
					return el(
						'div',
						{ className: 'project-collage__media' },
						el(
							'div',
							{ className: 'project-collage__placeholder' },
							mediaUpload(item, index, function (open) {
								return el(Button, { variant: 'primary', onClick: open }, __('Choose image', 'taapr'));
							})
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'project-collage__media' },
					el('img', { className: 'project-collage__image', src: item.imageUrl, alt: item.imageAlt }),
					el(
						'div',
						{ className: 'project-collage__actions' },
						mediaUpload(item, index, function (open) {
							return el(Button, { variant: 'secondary', size: 'small', onClick: open }, __('Replace image', 'taapr'));
						}),
						el(
							Button,
							{
								variant: 'secondary',
								size: 'small',
								isDestructive: true,
								onClick: function () {
									updateItem(index, { imageId: 0, imageUrl: '', imageAlt: '' });
								},
							},
							__('Remove', 'taapr')
						)
					)
				);
			}

			return el(
				'div',
				blockProps,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __('Title', 'taapr'), initialOpen: true },
						el(SelectControl, {
							label: __('Heading level', 'taapr'),
							help: __('Use the level that fits the page outline (usually H2).', 'taapr'),
							value: String(level),
							options: [1, 2, 3, 4, 5, 6].map(function (n) {
								return { label: 'H' + n, value: String(n) };
							}),
							onChange: function (value) {
								setAttributes({ titleLevel: parseInt(value, 10) });
							},
						}),
						// Enlace del título: se busca un post/página por su nombre o se pega una URL
						el(
							BaseControl,
							{
								label: __('Title link', 'taapr'),
								id: 'project-collage-title-url',
								help: __('Search for a post or page, or paste a URL.', 'taapr'),
							},
							el(URLInput, {
								value: attributes.titleUrl || '',
								onChange: function (value) {
									setAttributes({ titleUrl: value });
								},
							})
						),
						attributes.titleUrl
							? el(ToggleControl, {
								label: __('Open in new tab', 'taapr'),
								checked: !!attributes.titleNewTab,
								onChange: function (value) {
									setAttributes({ titleNewTab: !!value });
								},
							})
							: null,
						attributes.titleUrl
							? el(
								Button,
								{
									variant: 'link',
									isDestructive: true,
									onClick: function () {
										setAttributes({ titleUrl: '', titleNewTab: false });
									},
								},
								__('Remove link', 'taapr')
							)
							: null
					),
					items.map(function (item, index) {
						return el(
							PanelBody,
							{
								key: index,
								title: __('Image', 'taapr') + ' ' + (index + 1),
								initialOpen: false,
							},
							el(TextControl, {
								label: __('Alt text', 'taapr'),
								help: __('Describes the image for screen readers.', 'taapr'),
								value: item.imageAlt,
								onChange: function (value) {
									updateItem(index, { imageAlt: value });
								},
							})
						);
					})
				),
				el(
					'div',
					{ className: 'project-collage__intro' },
					el(RichText, {
						tagName: 'h' + level,
						className: 'project-collage__title' + (attributes.titleUrl ? ' has-link' : ''),
						value: attributes.title,
						onChange: function (value) {
							setAttributes({ title: value });
						},
						placeholder: __('Project title', 'taapr'),
						allowedFormats: ['core/italic'],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-collage__tags',
						value: attributes.tags,
						onChange: function (value) {
							setAttributes({ tags: value });
						},
						placeholder: __('Tags, one per line (Shift + Enter)', 'taapr'),
						allowedFormats: [],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-collage__description',
						value: attributes.description,
						onChange: function (value) {
							setAttributes({ description: value });
						},
						placeholder: __('Write a short description of the project…', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
				),
				items.map(function (item, index) {
					return el(
						'figure',
						{ key: index, className: 'project-collage__item project-collage__item--' + (index + 1) },
						renderMedia(item, index),
						el(RichText, {
							tagName: 'figcaption',
							className: 'project-collage__caption',
							value: item.caption,
							onChange: function (value) {
								updateItem(index, { caption: value });
							},
							placeholder: __('Caption or mention - Author’s credit', 'taapr'),
							allowedFormats: TEXT_FORMATS,
						})
					);
				})
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);