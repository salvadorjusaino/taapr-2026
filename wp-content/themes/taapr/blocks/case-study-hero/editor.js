( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	var LEVELS = [ 1, 2, 3, 4, 5, 6 ];
	var TEXT_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

	function spacer() {
		return el( 'div', { className: 'case-study-hero-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'case-study-hero-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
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
		return el( 'button', { type: 'button', className: 'case-study-hero-editor__button', onClick: onClick }, label );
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
		var blockProps = be.useBlockProps( { className: 'case-study-hero' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.isPreview ) {
			var url = window.caseStudyHeroBlock && window.caseStudyHeroBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'case-study-hero-editor__preview' } ) : null;
		}

		var focal = a.focalPoint || CENTER;
		var hasMedia = !! ( a.videoUrl || a.imageUrl );
		var level = LEVELS.indexOf( a.titleLevel ) > -1 ? a.titleLevel : 1;

		// Editable text of the attribute "name".
		function text( tagName, name, placeholder, formats, extraClass ) {
			return el( be.RichText, {
				tagName: tagName,
				className: 'case-study-hero__' + name + ( extraClass || '' ),
				value: a[ name ] || '',
				allowedFormats: formats,
				disableLineBreaks: name === 'tag',
				placeholder: placeholder,
				onChange: function ( v ) {
					var change = {};
					change[ name ] = v;
					props.setAttributes( change );
				},
			} );
		}

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( media ) {
			if ( ! media || ! media.url ) { return; }
			props.setAttributes( isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function mediaButtons() {
			return el( Fragment, null,
				picker( [ 'image', 'video' ], a.videoId || a.imageId, selectMedia, hasMedia
					? __( 'Replace image or video', 'taapr' )
					: __( 'Select image or video', 'taapr' ) ),
				hasMedia ? pillButton( __( 'Remove', 'taapr' ), function () { props.setAttributes( NO_MEDIA ); } ) : null
			);
		}

		// Image shown while the video loads, or if it can't play.
		function coverSettings() {
			return el(
				c.BaseControl,
				{
					label: __( 'Cover image', 'taapr' ),
					help: __( 'Shown while the video loads, or if the device does not play it.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				a.imageUrl ? el( 'img', { src: a.imageUrl, alt: '', className: 'case-study-hero-editor__cover' } ) : null,
				el( 'div', { className: 'case-study-hero-editor__row' },
					picker( [ 'image' ], a.imageId, function ( media ) {
						if ( media && media.url ) {
							props.setAttributes( { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } );
						}
					}, a.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) ),
					a.imageUrl ? pillButton( __( 'Remove cover', 'taapr' ), function () {
						props.setAttributes( { imageId: 0, imageUrl: '', imageAlt: '' } );
					} ) : null
				)
			);
		}

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null,
				el( c.PanelBody, { title: __( 'Image or video', 'taapr' ), initialOpen: true },
					el( 'div', { className: 'case-study-hero-editor__row' }, mediaButtons() ),
					hasMedia ? el( Fragment, null,
						spacer(),
						el( c.FocalPointPicker, {
							label: __( 'Focal point', 'taapr' ),
							help: __( 'The part that stays visible when the image is cropped.', 'taapr' ),
							url: a.videoUrl || a.imageUrl,
							value: focal,
							onChange: function ( v ) { props.setAttributes( { focalPoint: v } ); },
							__nextHasNoMarginBottom: true,
						} ),
						spacer(),
						a.videoUrl ? coverSettings() : el( c.TextControl, {
							label: __( 'Alt text', 'taapr' ),
							help: __( 'Describes the image for screen readers.', 'taapr' ),
							value: a.imageAlt || '',
							onChange: function ( v ) { props.setAttributes( { imageAlt: v } ); },
							__nextHasNoMarginBottom: true,
							__next40pxDefaultSize: true,
						} )
					) : null
				),
				el( c.PanelBody, { title: __( 'Title', 'taapr' ), initialOpen: true },
					el( c.SelectControl, {
						label: __( 'Heading level', 'taapr' ),
						help: __( 'Use H1 if this is the main title of the page.', 'taapr' ),
						value: String( level ),
						options: LEVELS.map( function ( n ) { return { label: 'H' + n, value: String( n ) }; } ),
						onChange: function ( v ) { props.setAttributes( { titleLevel: parseInt( v, 10 ) } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					spacer(),
					// Search a post or page by name, or paste a URL.
					el( c.BaseControl, {
						label: __( 'Title link', 'taapr' ),
						help: __( 'Search for a post or page, or paste a URL.', 'taapr' ),
						__nextHasNoMarginBottom: true,
					},
						el( be.URLInput, {
							value: a.titleUrl || '',
							onChange: function ( v ) { props.setAttributes( { titleUrl: v } ); },
						} )
					),
					a.titleUrl ? el( Fragment, null,
						spacer(),
						el( c.ToggleControl, {
							label: __( 'Open in new tab', 'taapr' ),
							checked: !! a.titleNewTab,
							onChange: function ( v ) { props.setAttributes( { titleNewTab: v } ); },
							__nextHasNoMarginBottom: true,
						} ),
						spacer(),
						pillButton( __( 'Remove link', 'taapr' ), function () {
							props.setAttributes( { titleUrl: '', titleNewTab: false } );
						} )
					) : null
				)
			),
			el( 'div', blockProps,
				el( 'figure', {
					className: 'case-study-hero__media' + ( hasMedia ? '' : ' is-empty' ),
					style: { '--case-study-hero-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
					onMouseMove: playVideo,
					onMouseLeave: pauseVideo,
				},
					a.imageUrl ? el( 'img', { className: 'case-study-hero__image', src: a.imageUrl, alt: '' } ) : null,
					a.videoUrl ? el( 'video', {
						key: a.videoUrl,
						className: 'case-study-hero__video',
						src: a.videoUrl + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null,
					el( 'div', { className: 'case-study-hero-editor__media' },
						hasMedia ? null : placeholderIcon(),
						mediaButtons()
					)
				),
				text( 'p', 'caption', __( 'Image credit or context', 'taapr' ), TEXT_FORMATS ),
				text( 'h' + level, 'title', __( 'Case study title', 'taapr' ), [ 'core/italic' ], a.titleUrl ? ' has-link' : '' ),
				el( 'div', { className: 'case-study-hero__meta' },
					text( 'p', 'tag', __( 'Tag', 'taapr' ), [] ),
					text( 'p', 'excerpt', __( 'Short excerpt of the case study…', 'taapr' ), TEXT_FORMATS )
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/case-study-hero', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
