/**
 * Bloque "Offset Pair" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y los datos (imágenes, alt y
 * captions) se guardan en el atributo "items", que siempre tiene dos elementos:
 *   1 = la imagen pequeña (más baja)  ·  2 = la imagen grande (más alta)
 * El switch "Swap image order" (atributo "reverse") intercambia de lado las dos imágenes.
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.offset-pair [.offset-pair--reverse]
 *     figure.offset-pair__item.offset-pair__item--1 | --2
 *       div.offset-pair__media > img.offset-pair__image
 *       figcaption.offset-pair__caption
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, PanelBody, TextControl, ToggleControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	const ITEM_COUNT = 2;
	const EMPTY_ITEM = { imageId: 0, imageUrl: '', imageAlt: '', caption: '' };
	const CAPTION_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

	registerBlockType( 'taapr/offset-pair', {
		edit: function Edit( props ) {
			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps( {
				className: 'offset-pair' + ( attributes.reverse ? ' offset-pair--reverse' : '' ),
			} );

			// Siempre dos elementos, aunque el atributo guardado tenga menos
			const saved = attributes.items || [];
			const items = [];
			for ( let i = 0; i < ITEM_COUNT; i++ ) {
				items.push( Object.assign( {}, EMPTY_ITEM, saved[ i ] ) );
			}

			// Cambia solo un elemento y conserva el otro tal cual
			function updateItem( index, changes ) {
				setAttributes( {
					items: items.map( function ( item, i ) {
						return i === index ? Object.assign( {}, item, changes ) : item;
					} ),
				} );
			}

			function selectImage( index ) {
				return function ( media ) {
					updateItem( index, {
						imageId: media.id,
						imageUrl: media.url,
						imageAlt: media.alt || '',
					} );
				};
			}

			// Envuelve un botón con el selector de la biblioteca de medios
			function mediaUpload( item, index, renderButton ) {
				return el(
					MediaUploadCheck,
					null,
					el( MediaUpload, {
						onSelect: selectImage( index ),
						allowedTypes: [ 'image' ],
						value: item.imageId || undefined,
						render: function ( obj ) {
							return renderButton( obj.open );
						},
					} )
				);
			}

			function renderMedia( item, index ) {
				// Sin imagen: marcador con el botón para elegirla
				if ( ! item.imageUrl ) {
					return el(
						'div',
						{ className: 'offset-pair__media' },
						el(
							'div',
							{ className: 'offset-pair__placeholder' },
							mediaUpload( item, index, function ( open ) {
								return el( Button, { variant: 'primary', onClick: open }, __( 'Choose image', 'taapr' ) );
							} )
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'offset-pair__media' },
					el( 'img', { className: 'offset-pair__image', src: item.imageUrl, alt: item.imageAlt } ),
					el(
						'div',
						{ className: 'offset-pair__actions' },
						mediaUpload( item, index, function ( open ) {
							return el( Button, { variant: 'secondary', size: 'small', onClick: open }, __( 'Replace image', 'taapr' ) );
						} ),
						el(
							Button,
							{
								variant: 'secondary',
								size: 'small',
								isDestructive: true,
								onClick: function () {
									updateItem( index, { imageId: 0, imageUrl: '', imageAlt: '' } );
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
						{ title: __( 'Layout', 'taapr' ), initialOpen: true },
						el( ToggleControl, {
							label: __( 'Swap image order', 'taapr' ),
							help: __( 'Swaps the two images: the large one goes to the other side (on mobile it also moves to the top).', 'taapr' ),
							checked: !! attributes.reverse,
							onChange: function ( value ) {
								setAttributes( { reverse: !! value } );
							},
						} )
					),
					items.map( function ( item, index ) {
						return el(
							PanelBody,
							{
								key: index,
								title: __( 'Image', 'taapr' ) + ' ' + ( index + 1 ),
								initialOpen: false,
							},
							el( TextControl, {
								label: __( 'Alt text', 'taapr' ),
								help: __( 'Describes the image for screen readers.', 'taapr' ),
								value: item.imageAlt,
								onChange: function ( value ) {
									updateItem( index, { imageAlt: value } );
								},
							} )
						);
					} )
				),
				items.map( function ( item, index ) {
					return el(
						'figure',
						{ key: index, className: 'offset-pair__item offset-pair__item--' + ( index + 1 ) },
						renderMedia( item, index ),
						el( RichText, {
							tagName: 'figcaption',
							className: 'offset-pair__caption',
							value: item.caption,
							onChange: function ( value ) {
								updateItem( index, { caption: value } );
							},
							placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
							allowedFormats: CAPTION_FORMATS,
						} )
					);
				} )
			);
		},

		// Bloque dinámico: no se guarda HTML, lo genera render.php
		save: function Save() {
			return null;
		},
	} );
} )( window.wp );
