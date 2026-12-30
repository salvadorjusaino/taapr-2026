( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var decode = wp.htmlEntities.decodeEntities;

	// Card heights, in the order of the design (sizes in style.css).
	var HEIGHTS = [ 'tall', 'short', 'medium' ];
	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { type: 'image', id: 0, url: '', alt: '', posterId: 0, posterUrl: '', focalPoint: CENTER };

	// The sidebar works with plain text and RichText with HTML.
	function encode( text ) {
		return String( text ).replace( /&/g, '&amp;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' );
	}

	function heightOf( item, index ) {
		return HEIGHTS.indexOf( item.height ) > -1 ? item.height : HEIGHTS[ index % 3 ];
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
		return el( 'div', { className: 'selected-work-editor__spacer' } );
	}

	function pill( label, onClick ) {
		return el( 'button', { type: 'button', className: 'selected-work-editor__button', onClick: onClick }, label );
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
			{ label: label, help: help, className: 'selected-work-editor__url', __nextHasNoMarginBottom: true },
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
		return el( c.SVG, { className: 'selected-work-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	function arrow() {
		return el(
			'span',
			{ className: 'link-arrow', 'aria-hidden': true },
			el( c.SVG, { width: 26, height: 8, fill: 'none', viewBox: '0 0 26 8' },
				el( c.Path, { fill: 'currentColor', d: 'M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z' } )
			)
		);
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var items = Array.isArray( a.items ) ? a.items : [];

		// The slider does not run in the editor: the row scrolls sideways.
		var blockProps = be.useBlockProps( { className: 'selected-work selected-work--editor' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.taaprSelectedWorkBlock && window.taaprSelectedWorkBlock.previewUrl;
			return el( 'div', blockProps, url ? el( 'img', { src: url, alt: '', className: 'selected-work-editor__preview' } ) : null );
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
		function addItem() {
			set( { items: items.concat( { height: HEIGHTS[ items.length % 3 ] } ) } );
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

		// Image shown while the video loads, or if it can't play.
		function coverSettings( item, i ) {
			return el(
				c.BaseControl,
				{
					label: __( 'Cover image', 'taapr' ),
					help: __( 'Shown while the video loads, or if the device does not play it.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				item.posterUrl ? el( 'img', { src: item.posterUrl, alt: '', className: 'selected-work-editor__cover' } ) : null,
				el(
					'div',
					{ className: 'selected-work-editor__row' },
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
				{ key: i, title: ( i + 1 ) + '. ' + ( decode( item.title || '' ) || __( 'Case study', 'taapr' ) ), initialOpen: false },
				text( __( 'Name', 'taapr' ), decode( item.title || '' ), function ( v ) { setItem( i, { title: encode( v ) } ); } ),
				spacer(),
				urlField( __( 'Link URL (optional)', 'taapr' ), null, item.link, function ( v ) { setItem( i, { link: v } ); } ),
				spacer(),
				toggle( __( 'Open in new tab', 'taapr' ), item.newTab, function ( v ) { setItem( i, { newTab: v } ); } ),
				spacer(),
				el( c.SelectControl, {
					label: __( 'Card height', 'taapr' ),
					value: heightOf( item, i ),
					options: [
						{ label: __( 'Tall', 'taapr' ), value: 'tall' },
						{ label: __( 'Medium', 'taapr' ), value: 'medium' },
						{ label: __( 'Short', 'taapr' ), value: 'short' },
					],
					onChange: function ( v ) { setItem( i, { height: v } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el(
					'div',
					{ className: 'selected-work-editor__row' },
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
					{ className: 'selected-work-editor__row' },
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
				{ key: i, className: 'parallax_item selected-work__item selected-work__item--' + heightOf( item, i ), onMouseEnter: playVideo, onMouseLeave: pauseVideo },
				el(
					'div',
					{
						className: 'parallax_inner selected-work__media' + ( item.url ? '' : ' is-empty' ),
						style: { '--selected-work-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
					},
					item.url ? null : placeholderIcon(),
					image ? el( 'img', { className: 'parallax_image selected-work__img', src: image, alt: '' } ) : null,
					isVideo && item.url ? el( 'video', {
						key: item.url,
						className: 'parallax_image selected-work__video',
						src: item.url + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null,
					el(
						'div',
						{ className: 'selected-work-editor__media' },
						mediaPicker( item, i ),
						pill( __( 'Remove item', 'taapr' ), function () { removeItem( i ); } )
					)
				),
				el( be.RichText, {
					tagName: 'h3',
					className: 'selected-work__title',
					value: item.title || '',
					allowedFormats: [],
					withoutInteractiveFormatting: true,
					disableLineBreaks: true,
					placeholder: __( 'Name', 'taapr' ),
					onChange: function ( v ) { setItem( i, { title: v } ); },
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
					{ title: __( 'Link below the slider', 'taapr' ), initialOpen: true },
					text( __( 'Text', 'taapr' ), decode( a.buttonText || '' ), function ( v ) { set( { buttonText: encode( v ) } ); } ),
					spacer(),
					urlField( __( 'Link URL', 'taapr' ), __( 'Without a URL the link does not show on the site.', 'taapr' ), a.buttonUrl, setter( 'buttonUrl' ) ),
					spacer(),
					toggle( __( 'Open in new tab', 'taapr' ), a.buttonNewTab, setter( 'buttonNewTab' ) )
				),
				items.map( itemPanel ),
				el( c.PanelBody, null, pill( __( 'Add item', 'taapr' ), addItem ) ),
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
					{ className: 'selected-work__head' },
					el( be.RichText, {
						tagName: 'p',
						className: 'selected-work__eyebrow',
						value: a.eyebrow || '',
						allowedFormats: [],
						withoutInteractiveFormatting: true,
						disableLineBreaks: true,
						placeholder: __( 'Label', 'taapr' ),
						onChange: setter( 'eyebrow' ),
					} ),
					el( be.RichText, {
						tagName: 'h2',
						className: 'selected-work__heading',
						value: a.heading || '',
						allowedFormats: [ 'core/italic' ],
						placeholder: __( 'Title. Press Enter for a new line.', 'taapr' ),
						onChange: setter( 'heading' ),
					} )
				),
				el(
					'div',
					{ className: 'selected-work__slider' },
					el(
						'ul',
						{ className: 'parallax_list selected-work__list' },
						items.map( card ),
						el(
							'li',
							{ key: 'add', className: 'parallax_item selected-work__item selected-work__item--' + HEIGHTS[ items.length % 3 ] },
							el( 'div', { className: 'parallax_inner is-add' }, pill( __( 'Add item', 'taapr' ), addItem ) ),
							// Keeps the box level with the images.
							el( 'div', { className: 'selected-work__title', 'aria-hidden': true }, '\u00a0' )
						)
					)
				),
				el(
					'div',
					{ className: 'selected-work__actions' },
					el(
						'span',
						{ className: 'selected-work__more' },
						el( be.RichText, {
							tagName: 'span',
							value: a.buttonText || '',
							allowedFormats: [],
							withoutInteractiveFormatting: true,
							disableLineBreaks: true,
							placeholder: __( 'Link text', 'taapr' ),
							onChange: setter( 'buttonText' ),
						} ),
						arrow()
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/selected-work', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
