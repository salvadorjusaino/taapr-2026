( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	// Right column: what can be added, and what a new block starts with.
	var ALLOWED_BLOCKS = [ 'core/paragraph', 'core/heading', 'core/list', 'core/image', 'core/video' ];
	var TEMPLATE = [
		[ 'core/paragraph', { placeholder: __( 'Write the article text…', 'taapr' ) } ],
		[ 'core/paragraph' ],
		[ 'core/heading', { level: 3, placeholder: __( 'Quote or key sentence', 'taapr' ) } ],
		[ 'core/paragraph' ],
		[ 'core/image' ],
	];

	function spacer() {
		return el( 'div', { className: 'project-article-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'project-article-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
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
		return el( 'button', { type: 'button', className: 'project-article-editor__button', onClick: onClick }, label );
	}

	function picker( types, value, onSelect, label ) {
		return el( be.MediaUploadCheck, null, el( be.MediaUpload, {
			onSelect: onSelect,
			allowedTypes: types,
			value: value || undefined,
			render: function ( obj ) { return pillButton( label, obj.open ); },
		} ) );
	}

	function Preview() {
		var url = window.projectArticleBlock && window.projectArticleBlock.previewUrl;
		return el( 'div', be.useBlockProps(), url ? el( 'img', { src: url, alt: '', className: 'project-article-editor__preview' } ) : null );
	}

	function Article( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var hasMedia = !! ( a.videoUrl || a.imageUrl );
		var focal = a.focalPoint || CENTER;
		var blockProps = be.useBlockProps( { className: 'project-article' } );
		var contentProps = be.useInnerBlocksProps(
			{ className: 'project-article__content' },
			{ allowedBlocks: ALLOWED_BLOCKS, template: TEMPLATE, templateLock: false }
		);

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( media ) {
			if ( ! media || ! media.url ) { return; }
			set( isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		function mediaButtons() {
			return el( Fragment, null,
				picker( [ 'image', 'video' ], a.videoId || a.imageId, selectMedia, hasMedia
					? __( 'Replace image or video', 'taapr' )
					: __( 'Select image or video', 'taapr' ) ),
				hasMedia ? pillButton( __( 'Remove', 'taapr' ), function () { set( NO_MEDIA ); } ) : null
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
				a.imageUrl ? el( 'img', { src: a.imageUrl, alt: '', className: 'project-article-editor__cover' } ) : null,
				el( 'div', { className: 'project-article-editor__row' },
					picker( [ 'image' ], a.imageId, function ( media ) {
						if ( media && media.url ) {
							set( { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } );
						}
					}, a.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) ),
					a.imageUrl ? pillButton( __( 'Remove cover', 'taapr' ), function () {
						set( { imageId: 0, imageUrl: '', imageAlt: '' } );
					} ) : null
				)
			);
		}

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null,
				el( c.PanelBody, { title: __( 'Image or video', 'taapr' ), initialOpen: true },
					el( 'div', { className: 'project-article-editor__row' }, mediaButtons() ),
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
							help: __( 'Describes the image for screen readers.', 'taapr' ),
							value: a.imageAlt || '',
							onChange: function ( v ) { set( { imageAlt: v } ); },
							__nextHasNoMarginBottom: true,
							__next40pxDefaultSize: true,
						} )
					) : null
				)
			),
			el( 'div', blockProps,
				el( 'div', { className: 'project-article__aside' },
					el( be.RichText, {
						tagName: 'p',
						className: 'project-article__subheading',
						value: a.subheading || '',
						allowedFormats: [ 'core/italic' ],
						placeholder: __( 'Subheading (optional)', 'taapr' ),
						onChange: function ( v ) { set( { subheading: v } ); },
					} ),
					el( 'figure', { className: 'project-article__figure' },
						el( 'div', {
							className: 'project-article__media' + ( hasMedia ? '' : ' is-empty' ),
							style: { '--project-article-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
							onMouseMove: playVideo,
							onMouseLeave: pauseVideo,
						},
							a.imageUrl ? el( 'img', { className: 'project-article__image', src: a.imageUrl, alt: '' } ) : null,
							a.videoUrl ? el( 'video', {
								key: a.videoUrl,
								className: 'project-article__video',
								src: a.videoUrl + '#t=0.001',
								muted: true,
								loop: true,
								playsInline: true,
								preload: 'metadata',
							} ) : null,
							el( 'div', { className: 'project-article-editor__media' },
								hasMedia ? null : placeholderIcon(),
								mediaButtons()
							)
						),
						el( be.RichText, {
							tagName: 'figcaption',
							className: 'project-article__caption',
							value: a.caption || '',
							allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
							placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
							onChange: function ( v ) { set( { caption: v } ); },
						} )
					)
				),
				el( 'div', contentProps )
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/project-article', {
		// Inserter preview: show the design image instead of the live block.
		edit: function ( props ) {
			return el( props.attributes.preview ? Preview : Article, props );
		},

		// Dynamic block: only the inner blocks are saved, and render.php receives them in $content.
		save: function () {
			return el( be.InnerBlocks.Content );
		},
	} );
} )( window.wp );
