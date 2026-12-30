( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { type: 'image', id: 0, url: '', alt: '', posterId: 0, posterUrl: '', focalPoint: CENTER };

	function formatOf( item ) {
		return item.format === 'portrait' ? 'portrait' : 'landscape';
	}

	function isVideoFile( media ) {
		return media.type === 'video' || String( media.mime || media.mime_type || '' ).indexOf( 'video/' ) === 0;
	}

	// The videos in the editor stay still and play while the mouse is over their card.
	function playVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		var played = video && video.paused && video.play();
		if ( played && played.catch ) { played.catch( function () {} ); }
	}
	function pauseVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		if ( video ) { video.pause(); }
	}

	function spacer() {
		return el( 'div', { className: 'project-gallery-editor__spacer' } );
	}

	function pill( label, onClick ) {
		return el( 'button', { type: 'button', className: 'project-gallery-editor__button', onClick: onClick }, label );
	}

	function text( label, value, onChange ) {
		return el( c.TextControl, {
			label: label,
			value: value || '',
			onChange: onChange,
			__nextHasNoMarginBottom: true,
			__next40pxDefaultSize: true,
		} );
	}

	function toggle( label, checked, onChange, help ) {
		return el( c.ToggleControl, {
			label: label,
			help: help,
			checked: !! checked,
			onChange: onChange,
			__nextHasNoMarginBottom: true,
		} );
	}

	function range( label, help, value, min, max, step, onChange ) {
		return el( c.RangeControl, {
			label: label,
			help: help,
			value: value,
			min: min,
			max: max,
			step: step,
			onChange: onChange,
			__nextHasNoMarginBottom: true,
			__next40pxDefaultSize: true,
		} );
	}

	function urlField( label, help, value, onChange ) {
		return el(
			c.BaseControl,
			{ label: label, help: help, className: 'project-gallery-editor__url', __nextHasNoMarginBottom: true },
			el( be.URLInput, {
				value: value || '',
				onChange: onChange,
				placeholder: __( 'Search or paste URL', 'taapr' ),
				isFullWidth: true,
				__nextHasNoMarginBottom: true,
			} )
		);
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'project-gallery-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var items = Array.isArray( a.items ) ? a.items : [];

		// The slider does not run in the editor: the row scrolls sideways.
		var blockProps = be.useBlockProps( { className: 'project-gallery project-gallery--editor' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.taaprProjectGalleryBlock && window.taaprProjectGalleryBlock.previewUrl;
			return el( 'div', blockProps, url ? el( 'img', { src: url, alt: '', className: 'project-gallery-editor__preview' } ) : null );
		}

		function setter( name ) {
			return function ( value ) {
				var change = {};
				change[ name ] = value;
				set( change );
			};
		}
		function setItem( index, change ) {
			set( { items: items.map( function ( item, i ) { return i === index ? Object.assign( {}, item, change ) : item; } ) } );
		}
		// Adds one item per file, in the format of the file. The empty items are filled first.
		function addMedia( files ) {
			var next = items.slice();
			( Array.isArray( files ) ? files : [ files ] ).forEach( function ( media ) {
				if ( ! media || ! media.url ) { return; }
				var item = Object.assign( {}, NO_MEDIA, {
					type: isVideoFile( media ) ? 'video' : 'image',
					id: media.id || 0,
					url: media.url,
					alt: media.alt || '',
					format: media.height > media.width ? 'portrait' : 'landscape',
				} );
				var empty = next.findIndex( function ( other ) { return ! other.url; } );
				if ( empty < 0 ) {
					next.push( item );
				} else {
					next[ empty ] = Object.assign( {}, next[ empty ], item );
				}
			} );
			set( { items: next } );
		}
		function removeItem( index ) {
			set( { items: items.filter( function ( item, i ) { return i !== index; } ) } );
		}
		function moveItem( index, step ) {
			var target = index + step;
			if ( target < 0 || target >= items.length ) { return; }
			var copy = items.slice();
			copy.splice( target, 0, copy.splice( index, 1 )[ 0 ] );
			set( { items: copy } );
		}

		// A new video keeps the image that was there as its cover.
		function selectMedia( index, media ) {
			if ( ! media || ! media.url ) { return; }
			var item = items[ index ];
			var next = Object.assign( {}, NO_MEDIA, { id: media.id || 0, url: media.url, alt: media.alt || '' } );
			if ( isVideoFile( media ) ) {
				var hadVideo = item.type === 'video';
				next.type = 'video';
				next.posterId = ( hadVideo ? item.posterId : item.id ) || 0;
				next.posterUrl = ( hadVideo ? item.posterUrl : item.url ) || '';
			}
			setItem( index, next );
		}

		function mediaPicker( item, i ) {
			return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
				onSelect: function ( media ) { selectMedia( i, media ); },
				allowedTypes: [ 'image', 'video' ],
				value: item.id || undefined,
				render: function ( obj ) {
					return pill( item.url ? __( 'Replace', 'taapr' ) : __( 'Select image or video', 'taapr' ), obj.open );
				},
			} ) );
		}

		function addButton() {
			return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
				onSelect: addMedia,
				allowedTypes: [ 'image', 'video' ],
				multiple: 'add',
				render: function ( obj ) { return pill( __( 'Add images or videos', 'taapr' ), obj.open ); },
			} ) );
		}

		// Image shown while the video loads, or if it can't play.
		function coverSettings( item, i ) {
			return el(
				c.BaseControl,
				{
					label: __( 'Cover image', 'taapr' ),
					help: __( 'Shown while the video loads, or if the device does not play it.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				item.posterUrl ? el( 'img', { src: item.posterUrl, alt: '', className: 'project-gallery-editor__cover' } ) : null,
				el(
					'div',
					{ className: 'project-gallery-editor__row' },
					el( be.MediaUploadCheck, null, el( be.MediaUpload, {
						onSelect: function ( media ) {
							if ( media && media.url ) { setItem( i, { posterId: media.id || 0, posterUrl: media.url } ); }
						},
						allowedTypes: [ 'image' ],
						value: item.posterId || undefined,
						render: function ( obj ) {
							return pill( item.posterUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ), obj.open );
						},
					} ) ),
					item.posterUrl ? pill( __( 'Remove cover', 'taapr' ), function () { setItem( i, { posterId: 0, posterUrl: '' } ); } ) : null
				)
			);
		}

		function itemPanel( item, i ) {
			var isVideo = item.type === 'video';
			return el(
				c.PanelBody,
				{ key: i, title: ( i + 1 ) + '. ' + ( isVideo ? __( 'Video', 'taapr' ) : __( 'Image', 'taapr' ) ), initialOpen: false },
				el( c.SelectControl, {
					label: __( 'Format', 'taapr' ),
					value: formatOf( item ),
					options: [
						{ label: __( 'Portrait (tall)', 'taapr' ), value: 'portrait' },
						{ label: __( 'Landscape (wide)', 'taapr' ), value: 'landscape' },
					],
					onChange: function ( v ) { setItem( i, { format: v } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el(
					'div',
					{ className: 'project-gallery-editor__row' },
					mediaPicker( item, i ),
					item.url ? pill( __( 'Remove', 'taapr' ), function () { setItem( i, NO_MEDIA ); } ) : null
				),
				spacer(),
				item.url ? el( Fragment, null,
					el( c.FocalPointPicker, {
						label: __( 'Focal point', 'taapr' ),
						url: item.url,
						value: item.focalPoint || CENTER,
						onChange: function ( v ) { setItem( i, { focalPoint: v } ); },
						__nextHasNoMarginBottom: true,
					} ),
					spacer(),
					isVideo ? coverSettings( item, i ) : text( __( 'Alt text', 'taapr' ), item.alt, function ( v ) { setItem( i, { alt: v } ); } ),
					spacer()
				) : null,
				el(
					'div',
					{ className: 'project-gallery-editor__row' },
					el( c.Button, { size: 'small', icon: 'arrow-up-alt2', label: __( 'Move up', 'taapr' ), disabled: i === 0, onClick: function () { moveItem( i, -1 ); } } ),
					el( c.Button, { size: 'small', icon: 'arrow-down-alt2', label: __( 'Move down', 'taapr' ), disabled: i === items.length - 1, onClick: function () { moveItem( i, 1 ); } } ),
					el( c.Button, { size: 'small', icon: 'trash', label: __( 'Remove item', 'taapr' ), isDestructive: true, onClick: function () { removeItem( i ); } } )
				)
			);
		}

		function card( item, i ) {
			var isVideo = item.type === 'video';
			var focal = item.focalPoint || CENTER;
			var image = isVideo ? item.posterUrl : item.url;
			return el(
				'li',
				{ key: i, className: 'parallax_item project-gallery__item project-gallery__item--' + formatOf( item ), onMouseEnter: playVideo, onMouseLeave: pauseVideo },
				el(
					'div',
					{
						className: 'parallax_inner project-gallery__media' + ( item.url ? '' : ' is-empty' ),
						style: { '--project-gallery-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
					},
					item.url ? null : placeholderIcon(),
					image ? el( 'img', { className: 'parallax_image project-gallery__img', src: image, alt: '' } ) : null,
					isVideo && item.url ? el( 'video', {
						key: item.url,
						className: 'parallax_image project-gallery__video',
						src: item.url + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null,
					el(
						'div',
						{ className: 'project-gallery-editor__media' },
						mediaPicker( item, i ),
						pill( formatOf( item ) === 'portrait' ? __( 'Make landscape', 'taapr' ) : __( 'Make portrait', 'taapr' ), function () {
							setItem( i, { format: formatOf( item ) === 'portrait' ? 'landscape' : 'portrait' } );
						} ),
						pill( __( 'Remove item', 'taapr' ), function () { removeItem( i ); } )
					)
				),
				// Optional. Empty: it does not show on the site.
				el( be.RichText, {
					tagName: 'p',
					className: 'project-gallery__caption',
					value: item.caption || '',
					allowedFormats: [ 'core/italic', 'core/link' ],
					placeholder: __( 'Caption or credit (optional)', 'taapr' ),
					onChange: function ( v ) { setItem( i, { caption: v } ); },
				} )
			);
		}

		return el(
			Fragment,
			null,
			el(
				be.InspectorControls,
				null,
				el(
					c.PanelBody,
					{ title: __( 'Title link', 'taapr' ), initialOpen: true },
					urlField(
						__( 'Link URL', 'taapr' ),
						__( 'Search a page of the site, or paste an external URL. Empty: the title has no link.', 'taapr' ),
						a.link,
						setter( 'link' )
					),
					spacer(),
					toggle( __( 'Open in new tab', 'taapr' ), a.newTab, setter( 'newTab' ) )
				),
				items.map( itemPanel ),
				el( c.PanelBody, null, addButton() ),
				el(
					c.PanelBody,
					{ title: __( 'Slider', 'taapr' ), initialOpen: false },
					el( 'p', null, __( 'These settings only show on the site, not in the editor.', 'taapr' ) ),
					range( __( 'Parallax amount (%)', 'taapr' ), __( '0 turns it off. A higher number crops the images more.', 'taapr' ), a.parallaxAmount, 0, 10, 1, setter( 'parallaxAmount' ) ),
					spacer(),
					range( __( 'Glide smoothing', 'taapr' ), __( 'Lower is smoother and slower.', 'taapr' ), a.lerp, 0.02, 1, 0.01, setter( 'lerp' ) ),
					spacer(),
					range( __( 'Drag smoothing', 'taapr' ), __( 'Higher follows the pointer more tightly.', 'taapr' ), a.dragLerp, 0.05, 1, 0.01, setter( 'dragLerp' ) ),
					spacer(),
					range( __( 'Inertia', 'taapr' ), __( 'Higher keeps moving longer after release.', 'taapr' ), a.friction, 0.8, 0.99, 0.01, setter( 'friction' ) ),
					spacer(),
					toggle( __( 'Entry animation', 'taapr' ), a.entryAnimation, setter( 'entryAnimation' ), __( 'The images flip up when the slider comes into view.', 'taapr' ) ),
					spacer(),
					toggle( __( 'Custom cursor', 'taapr' ), a.showCursor, setter( 'showCursor' ), __( 'Only with a mouse.', 'taapr' ) ),
					a.showCursor ? el( Fragment, null, spacer(), text( __( 'Cursor text', 'taapr' ), a.cursorLabel, setter( 'cursorLabel' ) ) ) : null
				)
			),
			el(
				'div',
				blockProps,
				el(
					'div',
					{ className: 'project-gallery__head' },
					el( be.RichText, {
						tagName: 'h2',
						className: 'project-gallery__title',
						value: a.title || '',
						allowedFormats: [],
						withoutInteractiveFormatting: true,
						placeholder: __( 'Project name', 'taapr' ),
						onChange: setter( 'title' ),
					} ),
					el( be.RichText, {
						tagName: 'p',
						className: 'project-gallery__tags',
						value: a.tags || '',
						allowedFormats: [],
						withoutInteractiveFormatting: true,
						placeholder: __( 'Services, one per line', 'taapr' ),
						onChange: setter( 'tags' ),
					} ),
					el( be.RichText, {
						tagName: 'p',
						className: 'project-gallery__text',
						value: a.text || '',
						allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
						placeholder: __( 'Project text', 'taapr' ),
						onChange: setter( 'text' ),
					} )
				),
				el(
					'div',
					{ className: 'project-gallery__slider' },
					el(
						'ul',
						{ className: 'parallax_list project-gallery__list' },
						items.map( card ),
						el(
							'li',
							{ key: 'add', className: 'parallax_item project-gallery__item project-gallery__item--portrait' },
							el( 'div', { className: 'parallax_inner is-add' }, addButton() )
						)
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/project-gallery', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
