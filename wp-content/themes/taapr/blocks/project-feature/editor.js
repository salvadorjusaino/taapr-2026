( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	function spacer() {
		return el( 'div', { className: 'project-feature-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'project-feature-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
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

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var focal = a.focalPoint || CENTER;
		var hasMedia = !! ( a.videoUrl || a.imageUrl );

		var blockProps = be.useBlockProps( {
			className: 'project-feature' + ( a.reversed ? ' project-feature--reversed' : '' ),
			style: { '--project-feature-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
		} );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.projectFeatureBlock && window.projectFeatureBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'project-feature-editor__preview' } ) : null;
		}

		function removeMedia() { set( NO_MEDIA ); }

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( media ) {
			if ( ! media || ! media.url ) { return; }
			set( isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function selectCover( media ) {
			if ( media && media.url ) { set( { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ); }
		}

		function pillButton( label, onClick ) {
			return el( 'button', { type: 'button', className: 'project-feature-editor__button', onClick: onClick }, label );
		}

		function picker( types, value, onSelect, label ) {
			return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
				onSelect: onSelect,
				allowedTypes: types,
				value: value || undefined,
				render: function ( obj ) { return pillButton( label, obj.open ); },
			} ) );
		}

		function mediaButtons() {
			return el( Fragment, null,
				picker( [ 'image', 'video' ], a.videoId || a.imageId, selectMedia, hasMedia
					? __( 'Replace image or video', 'taapr' )
					: __( 'Select image or video', 'taapr' ) ),
				hasMedia ? pillButton( __( 'Remove', 'taapr' ), removeMedia ) : null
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
				a.imageUrl ? el( 'img', { src: a.imageUrl, alt: '', className: 'project-feature-editor__cover' } ) : null,
				el( 'div', { className: 'project-feature-editor__row' },
					picker( [ 'image' ], a.imageId, selectCover, a.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) ),
					a.imageUrl ? pillButton( __( 'Remove cover', 'taapr' ), function () {
						set( { imageId: 0, imageUrl: '', imageAlt: '' } );
					} ) : null
				)
			);
		}

		var layoutPanel = el(
			c.PanelBody,
			{ title: __( 'Layout', 'taapr' ), initialOpen: true },
			el( c.ToggleControl, {
				label: __( 'Invert layout', 'taapr' ),
				help: a.reversed
					? __( 'Text on the left, image on the right.', 'taapr' )
					: __( 'Image on the left, text on the right.', 'taapr' ),
				checked: !! a.reversed,
				onChange: function ( v ) { set( { reversed: v } ); },
				__nextHasNoMarginBottom: true,
			} )
		);

		var linkPanel = el(
			c.PanelBody,
			{ title: __( 'Title link', 'taapr' ), initialOpen: true },
			el(
				c.BaseControl,
				{
					label: __( 'Link URL', 'taapr' ),
					help: __( 'Search a page of the site, or paste an external URL. Empty: the title has no link.', 'taapr' ),
					className: 'project-feature-editor__url',
					__nextHasNoMarginBottom: true,
				},
				el( be.URLInput, {
					value: a.link || '',
					onChange: function ( v ) { set( { link: v } ); },
					placeholder: __( 'Search or paste URL', 'taapr' ),
					isFullWidth: true,
					__nextHasNoMarginBottom: true,
				} )
			),
			spacer(),
			el( c.ToggleControl, {
				label: __( 'Open in new tab', 'taapr' ),
				checked: !! a.newTab,
				onChange: function ( v ) { set( { newTab: v } ); },
				__nextHasNoMarginBottom: true,
			} )
		);

		var mediaPanel = el(
			c.PanelBody,
			{ title: __( 'Image or video', 'taapr' ), initialOpen: true },
			el( 'div', { className: 'project-feature-editor__row' }, mediaButtons() ),
			hasMedia ? el( Fragment, null,
				spacer(),
				el( c.FocalPointPicker, {
					label: __( 'Focal point', 'taapr' ),
					help: __( 'The part that stays visible when the image is cropped.', 'taapr' ),
					url: a.videoUrl || a.imageUrl,
					value: focal,
					onChange: function ( v ) { set( { focalPoint: v } ); },
					__nextHasNoMarginBottom: true,
				} ),
				spacer(),
				a.videoUrl ? coverSettings() : el( c.TextControl, {
					label: __( 'Alt text', 'taapr' ),
					value: a.imageAlt || '',
					onChange: function ( v ) { set( { imageAlt: v } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} )
			) : null
		);

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null, layoutPanel, linkPanel, mediaPanel ),
			el(
				'div',
				blockProps,
				el( 'div', { className: 'project-feature__inner' },
					el( 'div', { className: 'project-feature__content' },
						el( 'div', { className: 'project-feature__track' },
							el( 'div', { className: 'project-feature__head' },
								el( be.RichText, {
									tagName: 'h2',
									className: 'project-feature__title',
									value: a.title || '',
									allowedFormats: [],
									withoutInteractiveFormatting: true,
									placeholder: __( 'Project name', 'taapr' ),
									onChange: function ( v ) { set( { title: v } ); },
								} ),
								el( be.RichText, {
									tagName: 'p',
									className: 'project-feature__tags',
									value: a.tags || '',
									allowedFormats: [],
									withoutInteractiveFormatting: true,
									placeholder: __( 'Services, one per line', 'taapr' ),
									onChange: function ( v ) { set( { tags: v } ); },
								} )
							)
						),
						el( be.RichText, {
							tagName: 'p',
							className: 'project-feature__text',
							value: a.text || '',
							allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
							placeholder: __( 'Project text', 'taapr' ),
							onChange: function ( v ) { set( { text: v } ); },
						} )
					),
					el( 'figure', { className: 'project-feature__figure' },
						el( 'div', {
							className: 'project-feature__media' + ( hasMedia ? '' : ' is-empty' ),
							onMouseMove: playVideo,
							onMouseLeave: pauseVideo,
						},
							a.imageUrl ? el( 'img', { className: 'project-feature__img', src: a.imageUrl, alt: '' } ) : null,
							a.videoUrl ? el( 'video', {
								key: a.videoUrl,
								className: 'project-feature__video',
								src: a.videoUrl + '#t=0.001',
								muted: true,
								loop: true,
								playsInline: true,
								preload: 'metadata',
							} ) : null,
							el( 'div', { className: 'project-feature-editor__media' },
								hasMedia ? null : placeholderIcon(),
								mediaButtons()
							)
						),
						// Optional. Empty: it only shows while the block is selected, and never on the site.
						a.caption || props.isSelected ? el( be.RichText, {
							tagName: 'figcaption',
							className: 'project-feature__caption',
							value: a.caption || '',
							allowedFormats: [ 'core/italic', 'core/link' ],
							placeholder: __( 'Caption or credit (optional)', 'taapr' ),
							onChange: function ( v ) { set( { caption: v } ); },
						} ) : null
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/project-feature', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
