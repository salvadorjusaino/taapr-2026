( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	// The names are plain text in the sidebar; RichText works with HTML.
	function toText( html ) {
		return wp.richText.getTextContent( wp.richText.create( { html: String( html || '' ) } ) );
	}
	function toHtml( text ) {
		return wp.escapeHtml.escapeHTML( text || '' );
	}

	function replaceAt( list, index, value ) {
		return list.map( function ( item, i ) { return i === index ? value : item; } );
	}
	function removeAt( list, index ) {
		return list.filter( function ( item, i ) { return i !== index; } );
	}
	function moveUp( list, index ) {
		var copy = list.slice();
		copy.splice( index - 1, 0, copy.splice( index, 1 )[ 0 ] );
		return copy;
	}

	function isVideo( media ) {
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
		return el( 'div', { className: 'industries-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'industries-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var items = a.items || [];
		var overlay = typeof a.overlay === 'number' ? a.overlay : 65;

		var blockProps = be.useBlockProps( {
			className: 'industries industries--editor',
			style: { '--industries-overlay': overlay / 100 },
		} );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.industriesBlock && window.industriesBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'industries-editor__preview' } ) : null;
		}

		function setItems( list ) { set( { items: list } ); }
		function setItem( index, change ) {
			setItems( replaceAt( items, index, Object.assign( {}, items[ index ], change ) ) );
		}
		function addItem() { setItems( items.concat( { label: '' } ) ); }

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( index, media ) {
			if ( ! media || ! media.url ) { return; }
			setItem( index, isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function mediaPicker( item, i, render ) {
			return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
				onSelect: function ( media ) { selectMedia( i, media ); },
				allowedTypes: [ 'image', 'video' ],
				value: item.videoId || item.imageId || undefined,
				render: render,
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
				item.imageUrl ? el( 'img', { src: item.imageUrl, alt: '', className: 'industries-editor__cover' } ) : null,
				el(
					'div',
					{ className: 'industries-editor__row' },
					el( be.MediaUploadCheck, null, el( be.MediaUpload, {
						onSelect: function ( media ) {
							if ( media && media.url ) { setItem( i, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ); }
						},
						allowedTypes: [ 'image' ],
						value: item.imageId || undefined,
						render: function ( obj ) {
							return el( c.Button, { variant: 'secondary', size: 'compact', onClick: obj.open },
								item.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) );
						},
					} ) ),
					item.imageUrl ? el( c.Button, {
						variant: 'tertiary',
						size: 'compact',
						isDestructive: true,
						onClick: function () { setItem( i, { imageId: 0, imageUrl: '', imageAlt: '' } ); },
					}, __( 'Remove cover', 'taapr' ) ) : null
				)
			);
		}

		function itemPanel( item, i ) {
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			return el(
				c.PanelBody,
				{ key: i, title: ( i + 1 ) + '. ' + ( toText( item.label ) || __( 'Industry', 'taapr' ) ), initialOpen: false },
				el( c.TextControl, {
					label: __( 'Name', 'taapr' ),
					value: toText( item.label ),
					onChange: function ( v ) { setItem( i, { label: toHtml( v ) } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el(
					'div',
					{ className: 'industries-editor__row' },
					mediaPicker( item, i, function ( obj ) {
						return el( c.Button, {
							variant: hasMedia ? 'secondary' : 'primary',
							size: 'compact',
							onClick: obj.open,
							className: 'is-wide',
						}, hasMedia ? __( 'Replace image or video', 'taapr' ) : __( 'Select image or video', 'taapr' ) );
					} ),
					hasMedia ? el( c.Button, {
						variant: 'tertiary',
						size: 'compact',
						isDestructive: true,
						onClick: function () { setItem( i, NO_MEDIA ); },
					}, __( 'Remove', 'taapr' ) ) : null
				),
				spacer(),
				hasMedia ? el( Fragment, null,
					el( c.FocalPointPicker, {
						label: __( 'Focal point', 'taapr' ),
						url: item.videoUrl || item.imageUrl,
						value: item.focalPoint || CENTER,
						onChange: function ( v ) { setItem( i, { focalPoint: v } ); },
						__nextHasNoMarginBottom: true,
					} ),
					spacer(),
					item.videoUrl ? coverSettings( item, i ) : el( c.TextControl, {
						label: __( 'Alt text', 'taapr' ),
						value: item.imageAlt || '',
						onChange: function ( v ) { setItem( i, { imageAlt: v } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					spacer()
				) : null,
				el(
					c.BaseControl,
					{ label: __( 'Link URL (optional)', 'taapr' ), className: 'industries-editor__url', __nextHasNoMarginBottom: true },
					el( be.URLInput, {
						value: item.url || '',
						onChange: function ( v ) { setItem( i, { url: v } ); },
						placeholder: __( 'Search or paste URL', 'taapr' ),
						isFullWidth: true,
						__nextHasNoMarginBottom: true,
					} )
				),
				spacer(),
				el( c.ToggleControl, {
					label: __( 'Open in new tab', 'taapr' ),
					checked: !! item.opensInNewTab,
					onChange: function ( v ) { setItem( i, { opensInNewTab: v } ); },
					__nextHasNoMarginBottom: true,
				} ),
				spacer(),
				el(
					'div',
					{ className: 'industries-editor__row' },
					el( c.Button, {
						variant: 'tertiary',
						size: 'small',
						disabled: i === 0,
						onClick: function () { setItems( moveUp( items, i ) ); },
					}, __( 'Move up', 'taapr' ) ),
					el( c.Button, {
						variant: 'tertiary',
						size: 'small',
						isDestructive: true,
						onClick: function () { setItems( removeAt( items, i ) ); },
					}, __( 'Remove industry', 'taapr' ) )
				)
			);
		}

		// In the editor every industry is a card, at any width, to see all the images at once.
		function card( item, i ) {
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			var focal = item.focalPoint || CENTER;
			return el(
				'div',
				{ key: i, className: 'industries__row' + ( hasMedia ? '' : ' is-empty' ), onMouseEnter: playVideo, onMouseLeave: pauseVideo },
				hasMedia ? null : placeholderIcon(),
				el(
					'div',
					{ className: 'industries__content' },
					el( be.RichText, {
						tagName: 'span',
						className: 'industries__link',
						value: item.label || '',
						allowedFormats: [],
						withoutInteractiveFormatting: true,
						disableLineBreaks: true,
						placeholder: __( 'Name', 'taapr' ),
						onChange: function ( v ) { setItem( i, { label: v } ); },
					} )
				),
				el(
					'div',
					{ className: 'industries-editor__media' },
					mediaPicker( item, i, function ( obj ) {
						return el( 'button', { type: 'button', className: 'industries-editor__button', onClick: obj.open },
							hasMedia ? __( 'Replace', 'taapr' ) : __( 'Select image or video', 'taapr' ) );
					} )
				),
				hasMedia ? el(
					'figure',
					{ className: 'industries__media', style: { '--industries-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' } },
					item.imageUrl ? el( 'img', { className: 'industries__img', src: item.imageUrl, alt: '' } ) : null,
					item.videoUrl ? el( 'video', {
						key: item.videoUrl,
						className: 'industries__video',
						src: item.videoUrl + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null
				) : null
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
					{ title: __( 'Marquee', 'taapr' ), initialOpen: true },
					el( c.RangeControl, {
						label: __( 'Seconds to cross the screen', 'taapr' ),
						help: __( 'Fewer seconds: faster. Tablets and phones use a part of this time.', 'taapr' ),
						value: a.speed || 30,
						min: 10,
						max: 90,
						step: 5,
						onChange: function ( v ) { set( { speed: typeof v === 'number' ? v : 30 } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					spacer(),
					el( c.RangeControl, {
						label: __( 'Darkening of the cards on phones (%)', 'taapr' ),
						value: overlay,
						min: 0,
						max: 80,
						step: 5,
						onChange: function ( v ) { set( { overlay: typeof v === 'number' ? v : 65 } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} )
				),
				items.map( itemPanel ),
				el(
					c.PanelBody,
					{ title: __( 'Add', 'taapr' ), initialOpen: true },
					el( c.Button, { variant: 'secondary', onClick: addItem }, __( 'Add industry', 'taapr' ) )
				)
			),
			el(
				'div',
				blockProps,
				el(
					'div',
					{ className: 'industries__head' },
					el( be.RichText, {
						tagName: 'p',
						className: 'industries__eyebrow',
						value: a.subtitle || '',
						allowedFormats: [],
						withoutInteractiveFormatting: true,
						disableLineBreaks: true,
						placeholder: __( 'Label', 'taapr' ),
						onChange: function ( v ) { set( { subtitle: v } ); },
					} ),
					el( be.RichText, {
						tagName: 'h2',
						className: 'industries__lead',
						value: a.title || '',
						allowedFormats: [ 'core/italic' ],
						placeholder: __( 'Title. Press Enter for a new line.', 'taapr' ),
						onChange: function ( v ) { set( { title: v } ); },
					} )
				),
				el(
					'div',
					{ className: 'industries__rows' },
					el(
						'div',
						{ className: 'industries__items' },
						items.map( card ),
						el( 'div', { className: 'industries-editor__add' },
							el( 'button', { type: 'button', className: 'industries-editor__button', onClick: addItem }, __( 'Add industry', 'taapr' ) )
						)
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/industries', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
