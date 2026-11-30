/**
 * Bloque "Reveal Blur" (JS plano, sin build: usa los globales wp.*).
 *
 * Nota: el bloque ahora es dinámico (render.php) para evitar validaciones frágiles.
 * - Guardado actual: solo InnerBlocks.Content
 * - Deprecated: estructura vieja con <section> + imágenes (para no romper contenido existente)
 */
(function (wp) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, InnerBlocks, BlockControls, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, ToolbarButton, PanelBody, ToggleControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	const ALLOWED_BLOCKS = ['core/paragraph', 'core/heading', 'core/list', 'core/buttons'];

	const TEMPLATE = [
		[
			'core/paragraph',
			{
				align: 'center',
				className: 'reveal__text',
				content: 'From Washington to Hong Kong.<br>Paris to Doha.<br>Accra to Los Angeles.',
			},
		],
		[
			'core/list',
			{ className: 'reveal__links' },
			[
				['core/list-item', { content: '<a href=\"mailto:hello@example.com\">Email</a>' }],
				['core/list-item', { content: '<a href=\"#\">Instagram</a>' }],
				['core/list-item', { content: '<a href=\"#\">LinkedIn</a>' }],
			],
		],
	];

	const PLACEHOLDER_IMAGE = 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%221600%22%20height%3D%22900%22%20viewBox%3D%220%200%201600%20900%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%230b0b0b%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%232a2a2a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%221600%22%20height%3D%22900%22%20fill%3D%22url(%23g)%22%2F%3E%3Crect%20x%3D%2280%22%20y%3D%2280%22%20width%3D%221440%22%20height%3D%22740%22%20rx%3D%2228%22%20fill%3D%22rgba(255%2C255%2C255%2C0.06)%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.14)%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2248%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22rgba(255%2C255%2C255%2C0.85)%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2CSegoe%20UI%2CRoboto%2CArial%22%20font-size%3D%2244%22%3ESelecciona%20una%20imagen%3C%2Ftext%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2255%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22rgba(255%2C255%2C255%2C0.55)%22%20font-family%3D%22-apple-system%2CBlinkMacSystemFont%2CSegoe%20UI%2CRoboto%2CArial%22%20font-size%3D%2224%22%3E(placeholder)%3C%2Ftext%3E%3C%2Fsvg%3E';

	function pickImage(setAttributes) {
		return function (media) {
			setAttributes({
				imageId: media.id,
				imageUrl: media.url,
				imageAlt: media.alt || '',
			});
		};
	}

	registerBlockType('taapr/reveal-blur', {
		deprecated: [
			{
				save: function SaveDeprecated(props) {
					const { imageUrl, imageAlt } = props.attributes;
					const blockProps = useBlockProps.save({ className: 'reveal' });

					return el(
						'section',
						blockProps,
						imageUrl
							? el(
								'div',
								{ className: 'reveal__blur', 'aria-hidden': 'true' },
								el('img', { src: imageUrl, alt: '', loading: 'lazy' })
							)
							: null,
						el(
							'div',
							{ className: 'reveal__band' },
							imageUrl ? el('img', { className: 'reveal__sharp', src: imageUrl, alt: imageAlt || '', loading: 'lazy' }) : null,
							el('div', { className: 'reveal__content' }, el(InnerBlocks.Content))
						)
					);
				},
			},
		],

		edit: function Edit(props) {
			const { attributes, setAttributes } = props;
			const { imageId, imageUrl, imageAlt, contentOverlay, asSpacer } = attributes;
			const blockProps = useBlockProps({ className: asSpacer ? 'spacer' : 'reveal' });

			const mediaButton = function (label, variant) {
				return el(
					MediaUploadCheck,
					null,
					el(MediaUpload, {
						onSelect: pickImage(setAttributes),
						allowedTypes: ['image'],
						value: imageId,
						render: function (obj) {
							return el(Button, { variant: variant, onClick: obj.open }, label);
						},
					})
				);
			};

			const inspector = el(
				InspectorControls,
				null,
				el(
					PanelBody,
					{ title: __('Tipo', 'taapr'), initialOpen: true },
					el(ToggleControl, {
						label: __('Usar como spacer', 'taapr'),
						help: __('Actívalo para que el bloque se renderice como .spacer en vez de .reveal.', 'taapr'),
						checked: !!asSpacer,
						onChange: function (value) {
							setAttributes({ asSpacer: !!value });
						},
					})
				),
				!asSpacer
					? el(
						PanelBody,
						{ title: __('Contenido', 'taapr'), initialOpen: true },
						el(ToggleControl, {
							label: __('Overlay en el contenido', 'taapr'),
							checked: contentOverlay !== false,
							onChange: function (value) {
								setAttributes({ contentOverlay: !!value });
							},
						})
					)
					: null
			);

			if (asSpacer) {
				return el('section', blockProps, inspector, el(InnerBlocks, { allowedBlocks: ALLOWED_BLOCKS }));
			}

			return el(
				'section',
				blockProps,
				inspector,
				el(
					BlockControls,
					{ group: 'block' },
					el(
						MediaUploadCheck,
						null,
						el(MediaUpload, {
							onSelect: pickImage(setAttributes),
							allowedTypes: ['image'],
							value: imageId,
							render: function (obj) {
								return el(
									ToolbarButton,
									{ onClick: obj.open },
									imageUrl ? __('Cambiar imagen', 'taapr') : __('Elegir imagen', 'taapr')
								);
							},
						})
					)
				),
				imageUrl
					? el('div', { className: 'reveal__blur', 'aria-hidden': 'true' }, el('img', { src: imageUrl, alt: '' }))
					: null,
				el(
					'div',
					{ className: 'reveal__band' },
					imageUrl
						? el('img', { className: 'reveal__sharp', src: imageUrl, alt: imageAlt })
						: el(
							'div',
							{ className: 'reveal__placeholder' },
							el('img', {
								className: 'reveal__sharp reveal__sharp--placeholder',
								src: PLACEHOLDER_IMAGE,
								alt: '',
								'aria-hidden': 'true',
							}),
							mediaButton(__('Elegir imagen', 'taapr'), 'primary')
						),
					el(
						'div',
						{ className: contentOverlay !== false ? 'reveal__content reveal__content--overlay' : 'reveal__content' },
						el(InnerBlocks, { template: TEMPLATE, allowedBlocks: ALLOWED_BLOCKS })
					)
				)
			);
		},

		save: function Save() {
			return el(InnerBlocks.Content);
		},
	});
})(window.wp);
