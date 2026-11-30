/**
 * Bloque "Profile Split" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.profile-split
 *     figure.profile-split__figure
 *       div.profile-split__media > img.profile-split__image
 *       figcaption.profile-split__caption
 *     div.profile-split__content
 *       div.profile-split__header
 *         h2.profile-split__title   (puede ser un enlace a un post: a.profile-split__title-link)
 *         p.profile-split__tags            (una etiqueta por línea: Shift + Enter)
 *       p.profile-split__description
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
		const byId = document.getElementById('media-profile-split-editor-script-js');
		if (byId && byId.src) {
			return byId.src;
		}
		const found = Array.prototype.slice.call(document.scripts).filter(function (s) {
			return s.src && s.src.indexOf('/profile-split/editor.js') > -1;
		})[0];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'pattern.jpg' : '';

	const TEXT_FORMATS = ['core/bold', 'core/italic', 'core/link'];

	registerBlockType('taapr/profile-split', {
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
			const blockProps = useBlockProps({ className: 'profile-split' + (attributes.reverse ? ' profile-split--reverse' : '') });
			const level = [1, 2, 3, 4, 5, 6].indexOf(attributes.titleLevel) > -1 ? attributes.titleLevel : 2;

			function onSelectImage(media) {
				setAttributes({
					imageId: media.id,
					imageUrl: media.url,
					imageAlt: media.alt || '',
				});
			}

			// Envuelve un botón con el selector de la biblioteca de medios
			function mediaUpload(renderButton) {
				return el(
					MediaUploadCheck,
					null,
					el(MediaUpload, {
						onSelect: onSelectImage,
						allowedTypes: ['image'],
						value: attributes.imageId || undefined,
						render: function (obj) {
							return renderButton(obj.open);
						},
					})
				);
			}

			function renderMedia() {
				// Sin imagen: marcador con el botón para elegirla
				if (!attributes.imageUrl) {
					return el(
						'div',
						{ className: 'profile-split__media' },
						el(
							'div',
							{ className: 'profile-split__placeholder' },
							mediaUpload(function (open) {
								return el(Button, { variant: 'primary', onClick: open }, __('Choose image', 'taapr'));
							})
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'profile-split__media' },
					el('img', { className: 'profile-split__image', src: attributes.imageUrl, alt: attributes.imageAlt }),
					el(
						'div',
						{ className: 'profile-split__actions' },
						mediaUpload(function (open) {
							return el(Button, { variant: 'secondary', size: 'small', onClick: open }, __('Replace image', 'taapr'));
						}),
						el(
							Button,
							{
								variant: 'secondary',
								size: 'small',
								isDestructive: true,
								onClick: function () {
									setAttributes({ imageId: 0, imageUrl: '', imageAlt: '' });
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
						{ title: __('Layout', 'taapr'), initialOpen: true },
						el(ToggleControl, {
							label: __('Image on the right', 'taapr'),
							help: __('Swaps the sides: the image goes to the right and the text to the left (tablet and desktop).', 'taapr'),
							checked: !!attributes.reverse,
							onChange: function (value) {
								setAttributes({ reverse: !!value });
							},
						})
					),
					el(
						PanelBody,
						{ title: __('Image', 'taapr'), initialOpen: false },
						el(TextControl, {
							label: __('Alt text', 'taapr'),
							help: __('Describes the image for screen readers.', 'taapr'),
							value: attributes.imageAlt,
							onChange: function (value) {
								setAttributes({ imageAlt: value });
							},
						})
					),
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
								id: 'profile-split-title-url',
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
					)
				),
				el(
					'figure',
					{ className: 'profile-split__figure' },
					renderMedia(),
					el(RichText, {
						tagName: 'figcaption',
						className: 'profile-split__caption',
						value: attributes.caption,
						onChange: function (value) {
							setAttributes({ caption: value });
						},
						placeholder: __('Caption or mention - Author’s credit', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
				),
				el(
					'div',
					{ className: 'profile-split__content' },
					el(
						'div',
						{ className: 'profile-split__header' },
						el(RichText, {
							tagName: 'h' + level,
							className: 'profile-split__title' + (attributes.titleUrl ? ' has-link' : ''),
							value: attributes.title,
							onChange: function (value) {
								setAttributes({ title: value });
							},
							placeholder: __('Name or title', 'taapr'),
							allowedFormats: ['core/italic'],
						}),
						el(RichText, {
							tagName: 'p',
							className: 'profile-split__tags',
							value: attributes.tags,
							onChange: function (value) {
								setAttributes({ tags: value });
							},
							placeholder: __('Tags, one per line (Shift + Enter)', 'taapr'),
							allowedFormats: [],
						})
					),
					el(RichText, {
						tagName: 'p',
						className: 'profile-split__description',
						value: attributes.description,
						onChange: function (value) {
							setAttributes({ description: value });
						},
						placeholder: __('Write a short description…', 'taapr'),
						allowedFormats: TEXT_FORMATS,
					})
				)
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);