( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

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
		return el( 'div', { className: 'snap-image-text-editor__spacer' } );
	}

	// Line drawing of a picture, while there is no image or video.
	function placeholderIcon() {
		return el( c.SVG, { className: 'snap-image-text-editor__icon', viewBox: '0 0 118 92', 'aria-hidden': true, focusable: false },
			el( c.Path, { d: 'M10 2h98a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V10a8 8 0 0 1 8-8Z' } ),
			el( c.Path, { d: 'M44 31a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' } ),
			el( c.Path, { d: 'M11 81 44 48l23 23 15-15 27 25' } )
		);
	}

	var CENTER = { x: 0.5, y: 0.5 };
	var NO_MEDIA = { imageId: 0, imageUrl: '', imageAlt: '', videoId: 0, videoUrl: '', focalPoint: CENTER };

	// The two base colors of the theme for the texts.
	var TEXT_COLORS = [
		{ name: __( 'White', 'taapr' ), slug: 'white', color: '#ffffff' },
		{ name: __( 'Dark gray', 'taapr' ), slug: 'dark', color: '#373737' },
	];

	function isVideo( media ) {
		return media.type === 'video' || String( media.mime || media.mime_type || '' ).indexOf( 'video/' ) === 0;
	}

	// The video in the editor stays still and plays while the mouse is over the block.
	function playVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		var played = video && video.paused && video.play();
		if ( played && played.catch ) { played.catch( function () {} ); }
	}
	function pauseVideo( event ) {
		var video = event.currentTarget.querySelector( 'video' );
		if ( video ) { video.pause(); }
	}

	function arrow() {
		return el(
			'span',
			{ className: 'snap-image-text__arrow link-arrow', 'aria-hidden': true },
			el( c.SVG, { width: 26, height: 8, fill: 'none', viewBox: '0 0 26 8' },
				el( c.Path, { fill: 'currentColor', d: 'M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z' } )
			)
		);
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var links = a.links || [];
		var level = a.headingLevel === 1 ? 1 : 2;
		var overlay = typeof a.overlay === 'number' ? a.overlay : 40;
		var isDark = a.textColor === 'dark';
		var focal = a.focalPoint || CENTER;
		var hasMedia = !! ( a.videoUrl || a.imageUrl );

		var blockProps = be.useBlockProps( {
			className: 'snap-image-text' + ( isDark ? ' snap-image-text--dark' : '' ) + ( a.titleSize === 'large' ? ' snap-image-text--large' : '' ),
			style: {
				'--snap-image-text-overlay': overlay / 100,
				'--snap-image-text-pos': ( focal.x * 100 ) + '% ' + ( focal.y * 100 ) + '%',
			},
		} );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.snapImageTextBlock && window.snapImageTextBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', className: 'snap-image-text-editor__preview' } ) : null;
		}

		function setLinks( list ) { set( { links: list } ); }
		function setLink( index, change ) {
			setLinks( replaceAt( links, index, Object.assign( {}, links[ index ], change ) ) );
		}
		function removeMedia() { set( NO_MEDIA ); }

		// An image replaces everything. A video keeps the image, which becomes its cover.
		function selectMedia( media ) {
			if ( ! media || ! media.url ) { return; }
			set( isVideo( media )
				? { videoId: media.id || 0, videoUrl: media.url, focalPoint: CENTER }
				: Object.assign( {}, NO_MEDIA, { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ) );
		}

		var mediaLabel = hasMedia
			? __( 'Replace image or video', 'taapr' )
			: __( 'Select image or video', 'taapr' );

		function mediaPicker( render ) {
			return el(
				be.MediaUploadCheck,
				null,
				el( be.MediaUpload, {
					onSelect: selectMedia,
					allowedTypes: [ 'image', 'video' ],
					value: a.videoId || a.imageId || undefined,
					render: render,
				} )
			);
		}

		// Buttons over the image (style.css, "EDITOR").
		function mediaButtons() {
			return el(
				'div',
				{ className: 'snap-image-text-editor__media' },
				hasMedia ? null : placeholderIcon(),
				mediaPicker( function ( obj ) {
					return el( 'button', { type: 'button', className: 'snap-image-text-editor__button', onClick: obj.open }, mediaLabel );
				} ),
				hasMedia ? el( 'button', {
					type: 'button',
					className: 'snap-image-text-editor__button',
					onClick: removeMedia,
				}, __( 'Remove', 'taapr' ) ) : null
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
				a.imageUrl ? el( 'img', {
					src: a.imageUrl,
					alt: '',
					className: 'snap-image-text-editor__cover',
				} ) : null,
				el(
					'div',
					{ className: 'snap-image-text-editor__row' },
					el( be.MediaUploadCheck, null, el( be.MediaUpload, {
						onSelect: function ( media ) {
							if ( media && media.url ) { set( { imageId: media.id || 0, imageUrl: media.url, imageAlt: media.alt || '' } ); }
						},
						allowedTypes: [ 'image' ],
						value: a.imageId || undefined,
						render: function ( obj ) {
							return el( c.Button, { variant: 'secondary', size: 'compact', onClick: obj.open },
								a.imageUrl ? __( 'Replace cover', 'taapr' ) : __( 'Add cover', 'taapr' ) );
						},
					} ) ),
					a.imageUrl ? el( c.Button, {
						variant: 'tertiary',
						size: 'compact',
						isDestructive: true,
						onClick: function () { set( { imageId: 0, imageUrl: '', imageAlt: '' } ); },
					}, __( 'Remove cover', 'taapr' ) ) : null
				)
			);
		}

		var mediaPanel = el(
			c.PanelBody,
			{ title: __( 'Image or video', 'taapr' ), initialOpen: true },
			el(
				'div',
				{ className: 'snap-image-text-editor__row' },
				mediaPicker( function ( obj ) {
					return el( c.Button, {
						variant: hasMedia ? 'secondary' : 'primary',
						size: 'compact',
						onClick: obj.open,
						className: 'is-wide',
					}, mediaLabel );
				} ),
				hasMedia ? el( c.Button, {
					variant: 'tertiary',
					size: 'compact',
					isDestructive: true,
					onClick: removeMedia,
				}, __( 'Remove', 'taapr' ) ) : null
			),
			spacer(),
			hasMedia
				? el( Fragment, null,
					el( c.FocalPointPicker, {
						label: __( 'Focal point', 'taapr' ),
						help: __( 'The part that stays visible on phones.', 'taapr' ),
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
					} ),
					spacer()
				)
				: null,
			el( c.RangeControl, {
				label: isDark ? __( 'Image and video lightening (%)', 'taapr' ) : __( 'Image and video darkening (%)', 'taapr' ),
				value: overlay,
				min: 0,
				max: 80,
				step: 5,
				onChange: function ( v ) { set( { overlay: typeof v === 'number' ? v : 40 } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} )
		);

		var linksPanel = el(
			c.PanelBody,
			{ title: __( 'Links', 'taapr' ), initialOpen: true },
			links.map( function ( link, i ) {
				return el(
					'div',
					{ key: i, className: 'snap-image-text-editor__item' },
					el( c.TextControl, {
						label: __( 'Text', 'taapr' ),
						value: link.label || '',
						onChange: function ( v ) { setLink( i, { label: v } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					spacer(),
					el(
						c.BaseControl,
						{
							label: __( 'Link URL', 'taapr' ),
							help: __( 'For an email address: mailto:name@domain.com', 'taapr' ),
							__nextHasNoMarginBottom: true,
						},
						el( be.URLInput, {
							value: link.url || '',
							onChange: function ( v ) { setLink( i, { url: v } ); },
							placeholder: __( 'Search or paste URL', 'taapr' ),
							isFullWidth: true,
							__nextHasNoMarginBottom: true,
						} )
					),
					spacer(),
					el( c.ToggleControl, {
						label: __( 'Open in new tab', 'taapr' ),
						checked: !! link.newTab,
						onChange: function ( v ) { setLink( i, { newTab: v } ); },
						__nextHasNoMarginBottom: true,
					} ),
					el(
						'div',
						{ className: 'snap-image-text-editor__row' },
						el( c.Button, {
							variant: 'tertiary',
							size: 'small',
							disabled: i === 0,
							onClick: function () { setLinks( moveUp( links, i ) ); },
						}, __( 'Move up', 'taapr' ) ),
						el( c.Button, {
							variant: 'tertiary',
							size: 'small',
							isDestructive: true,
							onClick: function () { setLinks( removeAt( links, i ) ); },
						}, __( 'Remove', 'taapr' ) )
					)
				);
			} ),
			el( c.Button, {
				variant: 'secondary',
				onClick: function () { setLinks( links.concat( { label: '', url: '', newTab: false } ) ); },
			}, __( 'Add link', 'taapr' ) )
		);

		var textPanel = el(
			c.PanelBody,
			{ title: __( 'Text', 'taapr' ), initialOpen: true },
			el( c.SelectControl, {
				label: __( 'Title size', 'taapr' ),
				value: a.titleSize === 'large' ? 'large' : 'small',
				options: [
					{ label: __( 'Small', 'taapr' ), value: 'small' },
					{ label: __( 'Large', 'taapr' ), value: 'large' },
				],
				onChange: function ( v ) { set( { titleSize: v } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} ),
			spacer(),
			el(
				c.BaseControl,
				{
					label: __( 'Text color', 'taapr' ),
					help: __( 'Title, text and links. White for dark images, dark gray for light images.', 'taapr' ),
					__nextHasNoMarginBottom: true,
				},
				el( c.ColorPalette, {
					'aria-label': __( 'Text color', 'taapr' ),
					colors: TEXT_COLORS,
					value: TEXT_COLORS[ isDark ? 1 : 0 ].color,
					disableCustomColors: true,
					clearable: false,
					onChange: function ( v ) { set( { textColor: v === TEXT_COLORS[ 1 ].color ? 'dark' : 'white' } ); },
				} )
			),
			spacer(),
			el( c.SelectControl, {
				label: __( 'Title level', 'taapr' ),
				help: __( 'Use H1 only if this is the main title of the page.', 'taapr' ),
				value: String( level ),
				options: [
					{ label: 'H1', value: '1' },
					{ label: 'H2', value: '2' },
				],
				onChange: function ( v ) { set( { headingLevel: parseInt( v, 10 ) === 1 ? 1 : 2 } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} )
		);

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null, mediaPanel, textPanel, linksPanel ),
			el(
				'div',
				blockProps,
				el(
					'section',
					{ className: 'snap-image-text__panel' + ( hasMedia ? '' : ' is-empty' ), onMouseMove: playVideo, onMouseLeave: pauseVideo },
					el(
						'div',
						{ className: 'snap-image-text__media' },
						a.imageUrl ? el( 'img', { className: 'snap-image-text__img', src: a.imageUrl, alt: '' } ) : null,
						a.videoUrl ? el( 'video', {
							key: a.videoUrl,
							className: 'snap-image-text__video',
							src: a.videoUrl + '#t=0.001',
							muted: true,
							loop: true,
							playsInline: true,
							preload: 'metadata',
						} ) : null
					),
					el(
						'div',
						{ className: 'snap-image-text__content' },
						mediaButtons(),
						// Enter starts a new line of the title.
						el( be.RichText, {
							tagName: 'h' + level,
							className: 'snap-image-text__title',
							value: a.title || '',
							allowedFormats: [],
							withoutInteractiveFormatting: true,
							placeholder: __( 'Title. Press Enter for a new line.', 'taapr' ),
							onChange: function ( v ) { set( { title: v } ); },
						} ),
						// Optional text. Empty: it only shows while the block is selected, and never on the site.
						a.text || props.isSelected ? el( be.RichText, {
							tagName: 'p',
							className: 'snap-image-text__text',
							value: a.text || '',
							allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
							placeholder: __( 'Write a text (optional)', 'taapr' ),
							onChange: function ( v ) { set( { text: v } ); },
						} ) : null,
						links.length ? el(
							'ul',
							{ className: 'snap-image-text__links' },
							links.map( function ( link, i ) {
								return el( 'li', { key: i },
									el( 'span', { className: 'snap-image-text__link' },
										el( 'span', null, link.label || __( 'Link', 'taapr' ) ),
										arrow()
									)
								);
							} )
						) : null
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/snap-image-text', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
