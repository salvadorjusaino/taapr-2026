( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	// Texts are stored as plain text; RichText works with HTML.
	function toHtml( text ) {
		return wp.escapeHtml.escapeHTML( text || '' );
	}
	function toText( html ) {
		return wp.richText.getTextContent( wp.richText.create( { html: String( html ) } ) ).replace( /\s*\n\s*/g, ' ' );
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

	function spacer() {
		return el( 'div', { className: 'snap-panels-editor__spacer' } );
	}

	// Line drawing of a picture, for the panels without image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'snap-panels-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	function isVideo( media ) {
		return media.type === 'video' || String( media.mime || media.mime_type || '' ).indexOf( 'video/' ) === 0;
	}

	// The video in the editor stays still and plays while the mouse is over the panel.
	function playVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		var played = video && video.paused && video.play();
		if ( played && played.catch ) { played.catch( function () {} ); }
	}
	function pauseVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		if ( video ) { video.pause(); }
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var panels = a.panels || [];
		var overlay = typeof a.overlay === 'number' ? a.overlay : 40;

		var blockProps = be.useBlockProps( {
			className: 'snap-panels',
			style: { '--snap-panels-overlay': overlay / 100 },
		} );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.snapPanelsBlock && window.snapPanelsBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'snap-panels-editor__preview' } ) : null;
		}

		function setPanels( list ) { set( { panels: list } ); }
		function setPanel( index, change ) {
			setPanels( replaceAt( panels, index, Object.assign( {}, panels[ index ], change ) ) );
		}

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( i, media ) {
			if ( ! media || ! media.url ) { return; }
			setPanel( i, isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function mediaLabel( panel ) {
			return panel.videoUrl || panel.imageUrl
				? __( 'Replace image or video', 'taapr' )
				: __( 'Select image or video', 'taapr' );
		}

		function mediaPicker( panel, i, render ) {
			return el(
				be.MediaUploadCheck,
				null,
				el( be.MediaUpload, {
					onSelect: function ( media ) { selectMedia( i, media ); },
					allowedTypes: [ 'image', 'video' ],
					value: panel.videoId || panel.imageId || undefined,
					render: render,
				} )
			);
		}

		// Buttons over the panel (style.css, "EDITOR").
		function panelButtons( panel, i ) {
			var hasMedia = !! ( panel.videoUrl || panel.imageUrl );
			return el(
				'div',
				{ className: 'snap-panels-editor__media' },
				hasMedia ? null : placeholderIcon(),
				mediaPicker( panel, i, function ( obj ) {
					return el( 'button', { type: 'button', className: 'snap-panels-editor__button', onClick: obj.open }, mediaLabel( panel ) );
				} ),
				hasMedia ? el( 'button', {
					type: 'button',
					className: 'snap-panels-editor__button',
					onClick: function () { setPanel( i, NO_MEDIA ); },
				}, __( 'Remove', 'taapr' ) ) : null
			);
		}

		// Image shown while the video loads, or if it can't play.
		function coverSettings( panel, i ) {
			return el(
				c.BaseControl,
				{
					label: __( 'Cover image', 'taapr' ),
					help: __( 'Shown while the video loads, or if the device does not play it.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				panel.imageUrl ? el( 'img', {
					src: panel.imageUrl,
					alt: '',
					className: 'snap-panels-editor__cover',
				} ) : null,
				el(
					'div',
					{ className: 'snap-panels-editor__row' },
					el( be.MediaUploadCheck, null, el( be.MediaUpload, {
						onSelect: function ( media ) {
							if ( media && media.url ) { setPanel( i, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ); }
						},
						allowedTypes: [ 'image' ],
						value: panel.imageId || undefined,
						render: function ( obj ) {
							return el( c.Button, { variant: 'secondary', size: 'compact', onClick: obj.open },
								panel.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) );
						},
					} ) ),
					panel.imageUrl ? el( c.Button, {
						variant: 'tertiary',
						size: 'compact',
						isDestructive: true,
						onClick: function () { setPanel( i, { imageId: 0, imageUrl: '', imageAlt: '' } ); },
					}, __( 'Remove cover', 'taapr' ) ) : null
				)
			);
		}

		function panelSettings( panel, i ) {
			var hasMedia = !! ( panel.videoUrl || panel.imageUrl );
			return el(
				c.PanelBody,
				{ key: i, title: ( i + 1 ) + '. ' + ( panel.title || __( 'Panel', 'taapr' ) ), initialOpen: i === 0 },
				el(
					'div',
					{ className: 'snap-panels-editor__row' },
					mediaPicker( panel, i, function ( obj ) {
						return el( c.Button, {
							variant: hasMedia ? 'secondary' : 'primary',
							size: 'compact',
							onClick: obj.open,
							className: 'is-wide',
						}, mediaLabel( panel ) );
					} ),
					hasMedia ? el( c.Button, {
						variant: 'tertiary',
						size: 'compact',
						isDestructive: true,
						onClick: function () { setPanel( i, NO_MEDIA ); },
					}, __( 'Remove', 'taapr' ) ) : null
				),
				spacer(),
				hasMedia
					? el( Fragment, null,
						el( c.FocalPointPicker, {
							label: __( 'Focal point', 'taapr' ),
							help: __( 'The part that stays visible on phones.', 'taapr' ),
							url: panel.videoUrl || panel.imageUrl,
							value: panel.focalPoint || CENTER,
							onChange: function ( v ) { setPanel( i, { focalPoint: v } ); },
							__nextHasNoMarginBottom: true,
						} ),
						spacer(),
						panel.videoUrl ? coverSettings( panel, i ) : el( c.TextControl, {
							label: __( 'Alt text', 'taapr' ),
							value: panel.imageAlt || '',
							onChange: function ( v ) { setPanel( i, { imageAlt: v } ); },
							__nextHasNoMarginBottom: true,
							__next40pxDefaultSize: true,
						} ),
						spacer()
					)
					: null,
				el( c.TextControl, {
					label: __( 'Title', 'taapr' ),
					value: panel.title || '',
					onChange: function ( v ) { setPanel( i, { title: v } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el( c.TextControl, {
					label: __( 'Button text', 'taapr' ),
					help: __( 'Empty: no button.', 'taapr' ),
					value: panel.buttonLabel || '',
					onChange: function ( v ) { setPanel( i, { buttonLabel: v } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el(
					c.BaseControl,
					{ label: __( 'Button URL', 'taapr' ), __nextHasNoMarginBottom: true },
					el( be.URLInput, {
						value: panel.url || '',
						onChange: function ( v ) { setPanel( i, { url: v } ); },
						placeholder: __( 'Search or paste URL', 'taapr' ),
						isFullWidth: true,
						__nextHasNoMarginBottom: true,
					} )
				),
				spacer(),
				el( c.ToggleControl, {
					label: __( 'Open in new tab', 'taapr' ),
					checked: !! panel.newTab,
					onChange: function ( v ) { setPanel( i, { newTab: v } ); },
					__nextHasNoMarginBottom: true,
				} ),
				el(
					'div',
					{ className: 'snap-panels-editor__row' },
					el( c.Button, {
						variant: 'tertiary',
						size: 'small',
						disabled: i === 0,
						onClick: function () { setPanels( moveUp( panels, i ) ); },
					}, __( 'Move up', 'taapr' ) ),
					el( c.Button, {
						variant: 'tertiary',
						size: 'small',
						isDestructive: true,
						onClick: function () { setPanels( removeAt( panels, i ) ); },
					}, __( 'Remove panel', 'taapr' ) )
				)
			);
		}

		var settings = el(
			c.PanelBody,
			{ title: __( 'Style', 'taapr' ), initialOpen: false },
			el( c.RangeControl, {
				label: __( 'Image and video darkening (%)', 'taapr' ),
				value: overlay,
				min: 0,
				max: 80,
				step: 5,
				onChange: function ( v ) { set( { overlay: typeof v === 'number' ? v : 40 } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} )
		);

		return el(
			Fragment,
			null,
			el(
				be.InspectorControls,
				null,
				panels.map( panelSettings ),
				el(
					c.PanelBody,
					{ title: __( 'Add', 'taapr' ), initialOpen: true },
					el( c.Button, {
						variant: 'secondary',
						onClick: function () { setPanels( panels.concat( { title: '', buttonLabel: 'View our work' } ) ); },
					}, __( 'Add panel', 'taapr' ) )
				),
				settings
			),
			el(
				'div',
				blockProps,
				panels.map( function ( panel, i ) {
					var focal = panel.focalPoint || CENTER;
					return el(
						'section',
						{ key: i, className: 'snap-panels__panel' + ( panel.videoUrl || panel.imageUrl ? '' : ' is-empty' ), onMouseMove: playVideo, onMouseLeave: pauseVideo },
						el(
							'div',
							{ className: 'snap-panels__media', style: { '--snap-panels-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' } },
							panel.imageUrl ? el( 'img', { className: 'snap-panels__img', src: panel.imageUrl, alt: '' } ) : null,
							panel.videoUrl ? el( 'video', {
								key: panel.videoUrl,
								className: 'snap-panels__video',
								src: panel.videoUrl + '#t=0.001',
								muted: true,
								loop: true,
								playsInline: true,
								preload: 'metadata',
							} ) : null
						),
						el(
							'div',
							{ className: 'snap-panels__content' },
							panelButtons( panel, i ),
							el( be.RichText, {
								tagName: 'h2',
								className: 'snap-panels__title',
								value: toHtml( panel.title ),
								allowedFormats: [],
								withoutInteractiveFormatting: true,
								disableLineBreaks: true,
								placeholder: __( 'Title', 'taapr' ),
								onChange: function ( v ) { setPanel( i, { title: toText( v ) } ); },
							} ),
							panel.buttonLabel ? el( 'span', { className: 'btn-animate-chars snap-panels__button' },
								el( 'div', { className: 'btn-animate-chars__bg' } ),
								el( 'span', { className: 'btn-animate-chars__text' }, panel.buttonLabel )
							) : null
						)
					);
				} )
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/snap-panels', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
