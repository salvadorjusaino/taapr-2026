( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	// One item per position: 1 wide (left), 2 tall (right), 3 large wide (bottom).
	var ITEM_COUNT = 3;
	var TEXT_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];
	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	function spacer() {
		return el( 'div', { className: 'project-collage-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'project-collage-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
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
		return el( 'button', { type: 'button', className: 'project-collage-editor__button', onClick: onClick }, label );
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
		var set = props.setAttributes;
		var level = [ 1, 2, 3, 4, 5, 6 ].indexOf( a.titleLevel ) > -1 ? a.titleLevel : 2;
		var blockProps = be.useBlockProps( { className: 'project-collage' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.isPreview ) {
			var url = window.projectCollageBlock && window.projectCollageBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'project-collage-editor__preview' } ) : null;
		}

		// Always three items. Blocks saved before the video option have no video fields.
		var saved = a.items || [];
		var items = [];
		for ( var i = 0; i < ITEM_COUNT; i++ ) {
			items.push( Object.assign( { caption: '' }, NO_MEDIA, saved[ i ] ) );
		}

		function update( index, changes ) {
			set( {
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
				item.imageUrl ? el( 'img', { src: item.imageUrl, alt: '', className: 'project-collage-editor__cover' } ) : null,
				el( 'div', { className: 'project-collage-editor__row' },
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
				{ key: index, title: __( 'Image or video', 'taapr' ) + ' ' + ( index + 1 ), initialOpen: false },
				el( 'div', { className: 'project-collage-editor__row' }, mediaButtons( item, index ) ),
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

		function figure( item, index ) {
			var focal = item.focalPoint || CENTER;
			var hasMedia = !! ( item.videoUrl || item.imageUrl );
			return el( 'figure', { key: index, className: 'project-collage__item project-collage__item--' + ( index + 1 ) },
				el( 'div', {
					className: 'project-collage__media' + ( hasMedia ? '' : ' is-empty' ),
					style: { '--project-collage-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%' },
					onMouseMove: playVideo,
					onMouseLeave: pauseVideo,
				},
					item.imageUrl ? el( 'img', { className: 'project-collage__image', src: item.imageUrl, alt: '' } ) : null,
					item.videoUrl ? el( 'video', {
						key: item.videoUrl,
						className: 'project-collage__video',
						src: item.videoUrl + '#t=0.001',
						muted: true,
						loop: true,
						playsInline: true,
						preload: 'metadata',
					} ) : null,
					el( 'div', { className: 'project-collage-editor__media' },
						hasMedia ? null : placeholderIcon(),
						mediaButtons( item, index )
					)
				),
				el( be.RichText, {
					tagName: 'figcaption',
					className: 'project-collage__caption',
					value: item.caption || '',
					allowedFormats: TEXT_FORMATS,
					placeholder: __( 'Caption or mention - Author’s credit', 'taapr' ),
					onChange: function ( v ) { update( index, { caption: v } ); },
				} )
			);
		}

		function titlePanel() {
			return el(
				c.PanelBody,
				{ title: __( 'Title', 'taapr' ), initialOpen: true },
				el( c.SelectControl, {
					label: __( 'Heading level', 'taapr' ),
					help: __( 'Use the level that fits the page outline (usually H2).', 'taapr' ),
					value: String( level ),
					options: [ 1, 2, 3, 4, 5, 6 ].map( function ( n ) { return { label: 'H' + n, value: String( n ) }; } ),
					onChange: function ( v ) { set( { titleLevel: parseInt( v, 10 ) } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				spacer(),
				el(
					c.BaseControl,
					{
						label: __( 'Title link', 'taapr' ),
						help: __( 'Search for a post or page, or paste a URL. Empty: the title has no link.', 'taapr' ),
						className: 'project-collage-editor__url',
						__nextHasNoMarginBottom: true,
					},
					el( be.URLInput, {
						value: a.titleUrl || '',
						onChange: function ( v ) { set( { titleUrl: v } ); },
						placeholder: __( 'Search or paste URL', 'taapr' ),
						isFullWidth: true,
						__nextHasNoMarginBottom: true,
					} )
				),
				a.titleUrl ? el( Fragment, null,
					spacer(),
					el( c.ToggleControl, {
						label: __( 'Open in new tab', 'taapr' ),
						checked: !! a.titleNewTab,
						onChange: function ( v ) { set( { titleNewTab: !! v } ); },
						__nextHasNoMarginBottom: true,
					} ),
					spacer(),
					pillButton( __( 'Remove link', 'taapr' ), function () { set( { titleUrl: '', titleNewTab: false } ); } )
				) : null
			);
		}

		function textField( tag, name, className, formats, placeholder ) {
			return el( be.RichText, {
				tagName: tag,
				className: 'project-collage__' + className,
				value: a[ name ] || '',
				allowedFormats: formats,
				placeholder: placeholder,
				onChange: function ( v ) {
					var change = {};
					change[ name ] = v;
					set( change );
				},
			} );
		}

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null, titlePanel(), items.map( mediaPanel ) ),
			el( 'div', blockProps,
				el( 'div', { className: 'project-collage__intro' },
					textField( 'h' + level, 'title', 'title', [ 'core/italic' ], __( 'Project title', 'taapr' ) ),
					textField( 'p', 'tags', 'tags', [], __( 'Tags, one per line', 'taapr' ) ),
					textField( 'p', 'description', 'description', TEXT_FORMATS, __( 'Write a short description of the project…', 'taapr' ) )
				),
				items.map( figure )
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/project-collage', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
