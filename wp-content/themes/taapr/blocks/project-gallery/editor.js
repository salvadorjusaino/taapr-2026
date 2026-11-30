/**
 * Bloque "Project Gallery" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y las imágenes se guardan
 * en el atributo "items": { imageId, imageUrl, imageAlt, caption, orientation }.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.project-gallery
 *     div.project-gallery__intro
 *       h2.project-gallery__title           (puede ser un enlace a un post: a.project-gallery__title-link)
 *       p.project-gallery__tags             (una etiqueta por línea: Shift + Enter)
 *       p.project-gallery__description
 *     div.project-gallery__track            (fila con scroll horizontal)
 *       figure.project-gallery__item.is-landscape | .is-portrait
 *         div.project-gallery__media > img.project-gallery__image
 *         figcaption.project-gallery__caption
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
		const byId = document.getElementById('media-project-gallery-editor-script-js');
		if (byId && byId.src) {
			return byId.src;
		}
		const found = Array.prototype.slice.call(document.scripts).filter(function (s) {
			return s.src && s.src.indexOf('/project-gallery/editor.js') > -1;
		})[0];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'pattern.jpg' : '';

	const TEXT_FORMATS = ['core/bold', 'core/italic', 'core/link'];
	const EMPTY_ITEM = { imageId: 0, imageUrl: '', imageAlt: '', caption: '', orientation: 'landscape' };

	registerBlockType('taapr/project-gallery', {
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
			const blockProps = useBlockProps({ className: 'project-gallery' });
			const level = [1, 2, 3, 4, 5, 6].indexOf(attributes.titleLevel) > -1 ? attributes.titleLevel : 2;
			const items = Array.isArray(attributes.items) ? attributes.items : [];

			function setItems(next) {
				setAttributes({ items: next });
			}

			// Cambia solo un elemento y conserva los demás
			function updateItem(index, changes) {
				setItems(
					items.map(function (item, i) {
						return i === index ? Object.assign({}, item, changes) : item;
					})
				);
			}

			function removeItem(index) {
				setItems(items.filter(function (item, i) { return i !== index; }));
			}

			// Mueve un elemento una posición (-1 izquierda, +1 derecha)
			function moveItem(index, direction) {
				const target = index + direction;
				if (target < 0 || target >= items.length) {
					return;
				}
				const next = items.slice();
				const moved = next.splice(index, 1)[0];
				next.splice(target, 0, moved);
				setItems(next);
			}

			function toItem(media, orientation) {
				return {
					imageId: media.id,
					imageUrl: media.url,
					imageAlt: media.alt || '',
					orientation: orientation || 'landscape',
				};
			}

			// Envuelve un botón con el selector de la biblioteca de medios
			function mediaUpload(onSelect, value, renderButton) {
				return el(
					MediaUploadCheck,
					null,
					el(MediaUpload, {
						onSelect: onSelect,
						allowedTypes: ['image'],
						value: value || undefined,
						render: function (obj) {
							return renderButton(obj.open);
						},
					})
				);
			}

			function renderItem(item, index) {
				const orientation = item.orientation === 'portrait' ? 'portrait' : 'landscape';
				return el(
					'figure',
					{ key: index, className: 'project-gallery__item is-' + orientation },
					el(
						'div',
						{ className: 'project-gallery__media' },
						item.imageUrl
							? el('img', { className: 'project-gallery__image', src: item.imageUrl, alt: item.imageAlt })
							: el(
								'div',
								{ className: 'project-gallery__placeholder' },
								mediaUpload(
									function (media) {
										updateItem(index, toItem(media, orientation));
									},
									item.imageId,
									function (open) {
										return el(Button, { variant: 'primary', onClick: open }, __('Choose image', 'taapr'));
									}
								)
							),
						el(
							'div',
							{ className: 'project-gallery__actions' },
							item.imageUrl
								? mediaUpload(
									function (media) {
										updateItem(index, toItem(media, orientation));
									},
									item.imageId,
									function (open) {
										return el(Button, { variant: 'secondary', size: 'small', onClick: open }, __('Replace image', 'taapr'));
									}
								)
								: null,
							// Switch: cambia entre formato horizontal y vertical
							el(Button, {
								variant: 'secondary',
								size: 'small',
								className: 'project-gallery__switch',
								onClick: function () {
									updateItem(index, { orientation: orientation === 'portrait' ? 'landscape' : 'portrait' });
								},
							}, orientation === 'portrait' ? __('Switch to landscape', 'taapr') : __('Switch to portrait', 'taapr')),
							el(Button, {
								variant: 'secondary',
								size: 'small',
								disabled: index === 0,
								onClick: function () { moveItem(index, -1); },
								'aria-label': __('Move left', 'taapr'),
							}, '←'),
							el(Button, {
								variant: 'secondary',
								size: 'small',
								disabled: index === items.length - 1,
								onClick: function () { moveItem(index, 1); },
								'aria-label': __('Move right', 'taapr'),
							}, '→'),
							el(Button, {
								variant: 'secondary',
								size: 'small',
								isDestructive: true,
								onClick: function () { removeItem(index); },
							}, __('Remove', 'taapr'))
						)
					),
					el(RichText, {
						tagName: 'figcaption',
						className: 'project-gallery__caption',
						value: item.caption,
						onChange: function (value) {
							updateItem(index, { caption: value });
						},
						placeholder: __('Caption or mention - Author’s credit', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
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
								id: 'project-gallery-title-url',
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
							{ key: index, title: __('Image', 'taapr') + ' ' + (index + 1), initialOpen: false },
							el(SelectControl, {
								label: __('Format', 'taapr'),
								value: item.orientation === 'portrait' ? 'portrait' : 'landscape',
								options: [
									{ label: __('Landscape (wide)', 'taapr'), value: 'landscape' },
									{ label: __('Portrait (tall)', 'taapr'), value: 'portrait' },
								],
								onChange: function (value) {
									updateItem(index, { orientation: value });
								},
							}),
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
					{ className: 'project-gallery__intro' },
					el(RichText, {
						tagName: 'h' + level,
						className: 'project-gallery__title' + (attributes.titleUrl ? ' has-link' : ''),
						value: attributes.title,
						onChange: function (value) {
							setAttributes({ title: value });
						},
						placeholder: __('Project title', 'taapr'),
						allowedFormats: ['core/italic'],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-gallery__tags',
						value: attributes.tags,
						onChange: function (value) {
							setAttributes({ tags: value });
						},
						placeholder: __('Tags, one per line (Shift + Enter)', 'taapr'),
						allowedFormats: [],
					}),
					el(RichText, {
						tagName: 'p',
						className: 'project-gallery__description',
						value: attributes.description,
						onChange: function (value) {
							setAttributes({ description: value });
						},
						placeholder: __('Write a short description of the project…', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
				),
				el(
					'div',
					{ className: 'project-gallery__track' },
					items.map(renderItem),
					el(
						'div',
						{ className: 'project-gallery__add' },
						el(
							Button,
							{
								variant: 'secondary',
								onClick: function () {
									setItems(items.concat([Object.assign({}, EMPTY_ITEM)]));
								},
							},
							__('Add image', 'taapr')
						)
					)
				)
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);