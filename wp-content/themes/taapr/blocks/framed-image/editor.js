/**
 * Bloque "Framed Image" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y los datos (imagen, alt y
 * caption) se guardan como atributos.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.framed-image
 *     figure.framed-image__figure
 *       div.framed-image__media > img.framed-image__image   (recortada tipo "cover", 3:2)
 *       figcaption.framed-image__caption                    (caption / crédito)
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, PanelBody, TextControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	const CAPTION_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

	registerBlockType( 'taapr/framed-image', {
		edit: function Edit( props ) {
			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps( { className: 'framed-image' } );

			function onSelectImage( media ) {
				setAttributes( {
					imageId: media.id,
					imageUrl: media.url,
					imageAlt: media.alt || '',
				} );
			}

			// Envuelve un botón con el selector de la biblioteca de medios
			function mediaUpload( renderButton ) {
				return el(
					MediaUploadCheck,
					null,
					el( MediaUpload, {
						onSelect: onSelectImage,
						allowedTypes: [ 'image' ],
						value: attributes.imageId || undefined,
						render: function ( obj ) {
							return renderButton( obj.open );
						},
					} )
				);
			}

			function renderMedia() {
				// Sin imagen: marcador con el botón para elegirla
				if ( ! attributes.imageUrl ) {
					return el(
						'div',
						{ className: 'framed-image__media' },
						el(
							'div',
							{ className: 'framed-image__placeholder' },
							mediaUpload( function ( open ) {
								return el( Button, { variant: 'primary', onClick: open }, __( 'Choose image', 'taapr' ) );
							} )
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'framed-image__media' },
					el( 'img', { className: 'framed-image__image', src: attributes.imageUrl, alt: attributes.imageAlt } ),
					el(
						'div',
						{ className: 'framed-image__actions' },
						mediaUpload( function ( open ) {
							return el( Button, { variant: 'secondary', size: 'small', onClick: open }, __( 'Replace image', 'taapr' ) );
						} ),
						el(
							Button,
							{
								variant: 'secondary',
								size: 'small',
								isDestructive: true,
								onClick: function () {
									setAttributes( { imageId: 0, imageUrl: '', imageAlt: '' } );
								},
							},
							__( 'Remove', 'taapr' )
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
						{ title: __( 'Image', 'taapr' ), initialOpen: true },
						el( TextControl, {
							label: __( 'Alt text', 'taapr' ),
							help: __( 'Describes the image for screen readers.', 'taapr' ),
							value: attributes.imageAlt,
							onChange: function ( value ) {
								setAttributes( { imageAlt: value } );
							},
						} )
					)
				),
				el(
					'figure',
					{ className: 'framed-image__figure' },
					renderMedia(),
					el( RichText, {
						tagName: 'figcaption',
						className: 'framed-image__caption',
						value: attributes.caption,
						onChange: function ( value ) {
							setAttributes( { caption: value } );
						},
						placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
						allowedFormats: CAPTION_FORMATS,
					} )
				)
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	} );
} )( window.wp );
