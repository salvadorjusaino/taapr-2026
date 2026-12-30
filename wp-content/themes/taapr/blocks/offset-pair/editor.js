( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var ITEM_COUNT = 2;
	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	function spacer() {
		return el( 'div', { className: 'offset-pair-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'offset-pair-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	function isVideo( media ) {
		return media.type === 'video' || String( media.mime || media.mime_type || '' ).indexOf( 'video/' ) === 0;
	}

	// The video in the editor stays still and plays while the mouse is over it.
	function playVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		var played = video && video.paused && video.play();
		if ( played && played.catch ) { played.catch( function () {} ); }
	}
	function pauseVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		if ( video ) { video.pause(); }
	}

	function pillButton( label, onClick ) {
		return el( 'button', { type: 'button', className: 'offset-pair-editor__button', onClick: onClick }, label );
	}

	function picker( types, value, onSelect, label ) {
		return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
			onSelect: onSelect,
			allowedTypes: types,
			value: value || undefined,
			render: function ( obj ) { return pillButton( label, obj.open ); },
		} ) );
	}

	function Edit( props ) {
		var a = props.attributes;
		var blockProps = be.useBlockProps( { className: 'offset-pair' + ( a.reverse ? ' offset-pair--reverse' : '' ) } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.offsetPairBlock && window.offsetPairBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'offset-pair-editor__preview' } ) : null;
		}

		// Always two items. Blocks saved before the video option have no video fields.
		var saved = a.items || [];
		var items = [];
		for ( var i = 0; i < ITEM_COUNT; i++ ) {
			items.push( Object.assign( { caption: '' }, NO_MEDIA, saved[ i ] ) );
		}

		function update( index, changes ) {
			props.setAttributes( {
				items: items.map( function ( item, n ) {
					return n === index ? Object.assign( {}, item, changes ) : item;
				} ),
			} );
		}

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( index, media ) {
			if ( ! media || ! media.url ) { return; }
			update( index, isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function mediaButtons( item, index ) {
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			return el( Fragment, null,
				picker( [ 'image', 'video' ], item.videoId || item.imageId, function ( media ) { selectMedia( index, media ); }, hasMedia
					? __( 'Replace image or video', 'taapr' )
					: __( 'Select image or video', 'taapr' ) ),
				hasMedia ? pillButton( __( 'Remove', 'taapr' ), function () { update( index, NO_MEDIA ); } ) : null
			);
		}

		// Image shown while the video loads, or if it can't play.
		function coverSettings( item, index ) {
			return el(
				c.BaseControl,
				{
					label: __( 'Cover image', 'taapr' ),
					help: __( 'Shown while the video loads, or if the device does not play it.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				item.imageUrl ? el( 'img', { src: item.imageUrl, alt: '', className: 'offset-pair-editor__cover' } ) : null,
				el( 'div', { className: 'offset-pair-editor__row' },
					picker( [ 'image' ], item.imageId, function ( media ) {
						if ( media && media.url ) {
							update( index, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } );
						}
					}, item.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) ),
					item.imageUrl ? pillButton( __( 'Remove cover', 'taapr' ), function () {
						update( index, { imageId: 0, imageUrl: '', imageAlt: '' } );
					} ) : null
				)
			);
		}

		function mediaPanel( item, index ) {
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			return el(
				c.PanelBody,
				{ key: index, title: __( 'Image or video', 'taapr' ) + ' ' + ( index + 1 ), initialOpen: true },
				el( 'div', { className: 'offset-pair-editor__row' }, mediaButtons( item, index ) ),
				hasMedia ? el( Fragment, null,
					spacer(),
					el( c.FocalPointPicker, {
						label: __( 'Focal point', 'taapr' ),
						help: __( 'The part that stays visible when the image is cropped.', 'taapr' ),
						url: item.videoUrl || item.imageUrl,
						value: item.focalPoint || CENTER,
						onChange: function ( v ) { update( index, { focalPoint: v } ); },
						__nextHasNoMarginBottom: true,
					} ),
					spacer(),
					item.videoUrl ? coverSettings( item, index ) : el( c.TextControl, {
						label: __( 'Alt text', 'taapr' ),
						help: __( 'Describes the image for screen readers.', 'taapr' ),
						value: item.imageAlt || '',
						onChange: function ( v ) { update( index, { imageAlt: v } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} )
				) : null
			);
		}

		function layoutPanel() {
			return el(
				c.PanelBody,
				{ title: __( 'Layout', 'taapr' ), initialOpen: true },
				el( c.ToggleControl, {
					label: __( 'Swap image order', 'taapr' ),
					help: __( 'The large one goes to the other side. On mobile it also moves to the top.', 'taapr' ),
					checked: !! a.reverse,
					onChange: function ( v ) { props.setAttributes( { reverse: !! v } ); },
					__nextHasNoMarginBottom: true,
				} )
			);
		}

		function figure( item, index ) {
			var focal = item.focalPoint || CENTER;
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			return el( 'figure', { key: index, className: 'offset-pair__item offset-pair__item--' + ( index + 1 ) },
				el( 'div', {
					className: 'offset-pair__media' + ( hasMedia ? '' : ' is-empty' ),
					style: { '--offset-pair-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
					onMouseMove: playVideo,
					onMouseLeave: pauseVideo,
				},
					item.imageUrl ? el( 'img', { className: 'offset-pair__image', src: item.imageUrl, alt: '' } ) : null,
					item.videoUrl ? el( 'video', {
						key: item.videoUrl,
						className: 'offset-pair__video',
						src: item.videoUrl + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null,
					el( 'div', { className: 'offset-pair-editor__media' },
						hasMedia ? null : placeholderIcon(),
						mediaButtons( item, index )
					)
				),
				el( be.RichText, {
					tagName: 'figcaption',
					className: 'offset-pair__caption',
					value: item.caption || '',
					allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
					placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
					onChange: function ( v ) { update( index, { caption: v } ); },
				} )
			);
		}

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null, layoutPanel(), items.map( mediaPanel ) ),
			el( 'div', blockProps, items.map( figure ) )
		);
	}

	wp.blocks.registerBlockType( 'taapr/offset-pair', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
