/**
 * Bloque "Image Spread" (JS plano, sin build: usa los globales wp.*).
 *
 * Bloque DINÁMICO: el HTML del front-end lo genera render.php (ver block.json -> "render").
 * Aquí solo vive la interfaz del editor; save() devuelve null y los datos (imágenes, alt y
 * captions) se guardan en el atributo "items", que siempre tiene dos elementos:
 *   1 = columna izquierda  ·  2 = columna derecha
 *
 * Estructura que pinta render.php (y que imita el editor):
 *   div.image-spread
 *     figure.image-spread__item.image-spread__item--1 | --2
 *       div.image-spread__media > img.image-spread__image
 *       figcaption.image-spread__caption
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { useBlockProps, RichText, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { Button, PanelBody, TextControl } = wp.components;
	const { createElement: el } = wp.element;
	const { __ } = wp.i18n;

	// Ruta de pattern.jpg: está junto a este editor.js. Se saca de la URL del propio script
	// (document.currentScript, o por el id que WordPress da a la etiqueta <script>, o buscándola por ruta).
	function getScriptSrc() {
		if ( document.currentScript && document.currentScript.src ) {
			return document.currentScript.src;
		}
		const byId = document.getElementById( 'media-image-spread-editor-script-js' );
		if ( byId && byId.src ) {
			return byId.src;
		}
		const found = Array.prototype.slice.call( document.scripts ).filter( function ( s ) {
			return s.src && s.src.indexOf( '/image-spread/editor.js' ) > -1;
		} )[ 0 ];
		return found ? found.src : '';
	}
	const SCRIPT_SRC = getScriptSrc();
	const PREVIEW_URL = SCRIPT_SRC ? SCRIPT_SRC.replace( /[?#].*$/, '' ).replace( /[^/]*$/, '' ) + 'pattern.jpg' : '';

	const ITEM_COUNT = 2;
	const EMPTY_ITEM = { imageId: 0, imageUrl: '', imageAlt: '', caption: '' };
	const CAPTION_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

	registerBlockType( 'taapr/image-spread', {
		edit: function Edit( props ) {
			// Vista previa del insertador (ver "example" en block.json): se muestra pattern.jpg tal cual
			if ( props.attributes.isPreview ) {
				return el(
					'div',
					useBlockProps( { className: 'is-inserter-preview' } ),
					el( 'img', { src: PREVIEW_URL, alt: '', style: { display: 'block', width: '100%', height: 'auto' } } )
				);
			}

			const { attributes, setAttributes } = props;
			const blockProps = useBlockProps( { className: 'image-spread' } );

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
						{ className: 'image-spread__media' },
						el(
							'div',
							{ className: 'image-spread__placeholder' },
							mediaUpload( item, index, function ( open ) {
								return el( Button, { variant: 'primary', onClick: open }, __( 'Choose image', 'taapr' ) );
							} )
						)
					);
				}

				// Con imagen: botones para cambiarla o quitarla (aparecen al pasar el ratón)
				return el(
					'div',
					{ className: 'image-spread__media' },
					el( 'img', { className: 'image-spread__image', src: item.imageUrl, alt: item.imageAlt } ),
					el(
						'div',
						{ className: 'image-spread__actions' },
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
					items.map( function ( item, index ) {
						return el(
							PanelBody,
							{
								key: index,
								title: __( 'Image', 'taapr' ) + ' ' + ( index + 1 ),
								initialOpen: index === 0,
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
						{ key: index, className: 'image-spread__item image-spread__item--' + ( index + 1 ) },
						renderMedia( item, index ),
						el( RichText, {
							tagName: 'figcaption',
							className: 'image-spread__caption',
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
