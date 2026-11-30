/**
 * Bloque "Project Article" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO con bloques internos: la columna derecha es un área de InnerBlocks
 * (párrafos, títulos, listas e imágenes de WordPress) y su HTML llega a render.php en $content.
 * Los datos de la columna izquierda (subtítulo, imagen, alt y caption) se guardan como atributos.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.project-article
 *     div.project-article__aside                       (columna izquierda, todo opcional)
 *       p.project-article__subheading
 *       figure.project-article__figure
 *         div.project-article__media > img.project-article__image
 *         figcaption.project-article__caption
 *     div.project-article__content                     (columna derecha: InnerBlocks)
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, useInnerBlocksProps, InnerBlocks, RichText, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, PanelBody, TextControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	const TEXT_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];
	const ALLOWED_BLOCKS = [ 'core/paragraph', 'core/heading', 'core/list', 'core/image' ];

	// Contenido inicial de la columna derecha (se puede cambiar, mover o borrar libremente)
	const TEMPLATE = [
		[ 'core/paragraph', { placeholder: __( 'Write the article text…', 'taapr' ) } ],
		[ 'core/paragraph' ],
		[ 'core/heading', { level: 3, placeholder: __( 'Quote or key sentence', 'taapr' ) } ],
		[ 'core/paragraph' ],
		[ 'core/image' ],
	];

	registerBlockType( 'taapr/project-article', {
		edit: function Edit( props ) {
			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps( { className: 'project-article' } );
			const innerBlocksProps = useInnerBlocksProps(
				{ className: 'project-article__content' },
				{ allowedBlocks: ALLOWED_BLOCKS, template: TEMPLATE, templateLock: false }
			);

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
						{ className: 'project-article__media' },
						el(
							'div',
							{ className: 'project-article__placeholder' },
							mediaUpload( function ( open ) {
								return el( Button, { variant: 'primary', onClick: open }, __( 'Choose image', 'taapr' ) );
							} )
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'project-article__media' },
					el( 'img', { className: 'project-article__image', src: attributes.imageUrl, alt: attributes.imageAlt } ),
					el(
						'div',
						{ className: 'project-article__actions' },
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
					'div',
					{ className: 'project-article__aside' },
					el( RichText, {
						tagName: 'p',
						className: 'project-article__subheading',
						value: attributes.subheading,
						onChange: function ( value ) {
							setAttributes( { subheading: value } );
						},
						placeholder: __( 'Subheading (optional)', 'taapr' ),
						allowedFormats: [ 'core/italic' ],
					} ),
					el(
						'figure',
						{ className: 'project-article__figure' },
						renderMedia(),
						el( RichText, {
							tagName: 'figcaption',
							className: 'project-article__caption',
							value: attributes.caption,
							onChange: function ( value ) {
								setAttributes( { caption: value } );
							},
							placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
							allowedFormats: TEXT_FORMATS,
						} )
					)
				),
				el( 'div', innerBlocksProps )
			);
		},

		// Bloque dinámico con bloques internos: se guardan los internos y render.php los recibe en $content
		save: function Save() {
			return el( InnerBlocks.Content );
		},
	} );
} )( window.wp );
