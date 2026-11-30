/**
 * Block "Full-Width Image" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y los datos (imagen, alt, caption)
 * se guardan como atributos del bloque.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   figure.full-image
 *     div.full-image__media > img.full-image__image   (la imagen se recorta tipo "cover")
 *     figcaption.full-image__caption                      (caption / crédito)
 */
(function (wp) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, BlockControls, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, ToolbarButton, PanelBody, TextControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	const CAPTION_FORMATS = ['core/bold', 'core/italic', 'core/link'];

	function pickImage(setAttributes) {
		return function (media) {
			setAttributes({
				imageId: media.id,
				imageUrl: media.url,
				imageAlt: media.alt || '',
			});
		};
	}

	registerBlockType('taapr/full-image', {
		edit: function Edit(props) {
			const { attributes, setAttributes } = props;
			const { imageId, imageUrl, imageAlt, caption } = attributes;
			const blockProps = useBlockProps({ className: 'full-image' });

			const mediaUpload = function (renderButton) {
				return el(
					MediaUploadCheck,
					null,
					el(MediaUpload, {
						onSelect: pickImage(setAttributes),
						allowedTypes: ['image'],
						value: imageId,
						render: function (obj) {
							return renderButton(obj.open);
						},
					})
				);
			};

			return el(
				'figure',
				blockProps,
				el(
					BlockControls,
					{ group: 'block' },
					mediaUpload(function (open) {
						return el(
							ToolbarButton,
							{ onClick: open },
							imageUrl ? __('Replace image', 'taapr') : __('Choose image', 'taapr')
						);
					})
				),
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __('Image', 'taapr') },
						el(TextControl, {
							label: __('Alt text', 'taapr'),
							help: __('Describes the image for screen readers.', 'taapr'),
							value: imageAlt,
							onChange: function (value) {
								setAttributes({ imageAlt: value });
							},
						})
					)
				),
				el(
					'div',
					{ className: 'full-image__media' },
					imageUrl
						? el('img', { className: 'full-image__image', src: imageUrl, alt: imageAlt })
						: el(
							'div',
							{ className: 'full-image__placeholder' },
							mediaUpload(function (open) {
								return el(Button, { variant: 'primary', onClick: open }, __('Choose image', 'taapr'));
							})
						)
				),
				el(RichText, {
					tagName: 'figcaption',
					className: 'full-image__caption',
					value: caption,
					onChange: function (value) {
						setAttributes({ caption: value });
					},
					placeholder: __('Caption or mention - Author’s credit', 'taapr'),
					allowedFormats: CAPTION_FORMATS,
				})
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	});
})(window.wp);