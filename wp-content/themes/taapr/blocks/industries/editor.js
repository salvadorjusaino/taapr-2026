/**
 * Editor (sin build): registra los bloques custom/industries y custom/industries-row.
 * Los metadatos (título, atributos, parent) vienen de cada block.json.
 */
( function ( wp ) {
	const { registerBlockType, createBlock } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const {
		useBlockProps,
		useInnerBlocksProps,
		InnerBlocks,
		RichText,
		InspectorControls,
		MediaUpload,
		MediaUploadCheck,
	} = wp.blockEditor;
	const { Button, PanelBody, TextControl, ToggleControl } = wp.components;
	const { useDispatch } = wp.data;

	/* ------------------------------------------------------------------
	 * Contenedor: Subtítulo + Título + filas + botón "Agregar fila"
	 * ---------------------------------------------------------------- */
	registerBlockType( 'custom/industries', {
		edit: function ( props ) {
			const { attributes, setAttributes, clientId } = props;
			const { insertBlock } = useDispatch( 'core/block-editor' );

			const blockProps = useBlockProps( { className: 'industries' } );
			const innerBlocksProps = useInnerBlocksProps(
				{ className: 'industries__rows' },
				{
					allowedBlocks: [ 'custom/industries-row' ],
					template: [ [ 'custom/industries-row' ] ],
					renderAppender: false, // usamos nuestro propio botón
				}
			);

			return el(
				'div',
				blockProps,
				el(
					'div',
					{ className: 'industries__head' },
					el( RichText, {
						tagName: 'p',
						className: 'industries__eyebrow',
						value: attributes.subtitle,
						onChange: ( value ) => setAttributes( { subtitle: value } ),
						placeholder: 'Subtítulo',
						allowedFormats: [],
					} ),
					el( RichText, {
						tagName: 'h2',
						className: 'industries__lead',
						value: attributes.title,
						onChange: ( value ) => setAttributes( { title: value } ),
						placeholder: 'Título',
						allowedFormats: [ 'core/bold', 'core/italic' ],
					} )
				),
				el( 'div', innerBlocksProps ),
				el(
					'div',
					{ className: 'industries__add' },
					el(
						Button,
						{
							variant: 'secondary',
							icon: 'plus',
							onClick: () =>
								insertBlock(
									createBlock( 'custom/industries-row' ),
									undefined, // al final
									clientId
								),
						},
						'Add new'
					)
				)
			);
		},

		// Bloque dinámico: el HTML lo genera PHP; aquí solo se guardan las filas hijas.
		save: function () {
			return el( InnerBlocks.Content );
		},
	} );

	/* ------------------------------------------------------------------
	 * Fila: título (con enlace opcional) + imagen
	 * ---------------------------------------------------------------- */
	registerBlockType( 'custom/industries-row', {
		edit: function ( props ) {
			const { attributes, setAttributes, clientId } = props;
			const { removeBlock } = useDispatch( 'core/block-editor' );
			const blockProps = useBlockProps({ className: 'industries__row', 'data-follower-item': '' } );

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Title link', initialOpen: true },
						el( TextControl, {
							label: 'URL',
							type: 'url',
							value: attributes.url,
							placeholder: 'https://',
							onChange: ( value ) => setAttributes( { url: value } ),
						} ),
						el( ToggleControl, {
							label: 'Open in a new tab',
							checked: !! attributes.opensInNewTab,
							onChange: ( value ) =>
								setAttributes( { opensInNewTab: value } ),
						} )
					),
					el(
						PanelBody,
						{ title: 'Image', initialOpen: true },
						el( TextControl, {
							label: 'Alternative text',
							value: attributes.imageAlt,
							onChange: ( value ) => setAttributes( { imageAlt: value } ),
						} )
					)
				),
				el(
					'div',
					blockProps,
					el( RichText, {
						tagName: 'p',
						className: 'industries__label',
						value: attributes.label,
						onChange: ( value ) => setAttributes( { label: value } ),
						placeholder: 'Row title',
						allowedFormats: [],
					} ),
					attributes.url
						? el(
								'small',
								{ className: 'industries__url' },
								'↗ ' + attributes.url
						  )
						: null,
					el(
						MediaUploadCheck,
						null,
						el( MediaUpload, {
							allowedTypes: [ 'image' ],
							value: attributes.imageId,
							onSelect: ( media ) => {
								const size =
									media.sizes && media.sizes.large
										? media.sizes.large.url
										: media.url;
								setAttributes( {
									imageId: media.id,
									imageUrl: size,
									imageAlt: attributes.imageAlt || media.alt || '',
								} );
							},
							render: ( { open } ) =>
								attributes.imageUrl
									? el(
											'div',
											{ className: 'industries__thumb' },
											el( 'img', {
												src: attributes.imageUrl,
												alt: attributes.imageAlt,
												onClick: open,
												style: { cursor: 'pointer' },
											} ),
											el(
												Button,
												{
													variant: 'link',
													isDestructive: true,
													onClick: () =>
														setAttributes( {
															imageId: 0,
															imageUrl: '',
														} ),
												},
												'Remove image'
											)
									  )
									: el(
											Button,
											{ variant: 'primary', onClick: open },
											'Select image'
									  ),
						} )
					),
					el(
						'div',
						{ className: 'industries__row-actions' },
						el(
							Button,
							{
								variant: 'secondary',
								isDestructive: true,
								onClick: () => removeBlock( clientId ),
							},
							'Remove'
						)
					)
				)
			);
		},

		// Dinámico: el HTML lo genera PHP.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
