( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useState = wp.element.useState;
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
		return el( 'div', { style: { height: 12 } } );
	}

	// "Move up" and "Remove" buttons shared by phrases and links.
	function rowActions( list, index, onChange ) {
		return el(
			'div',
			{ style: { display: 'flex', gap: 8, marginTop: 4 } },
			el( c.Button, {
				variant: 'tertiary',
				size: 'small',
				disabled: index === 0,
				onClick: function () { onChange( moveUp( list, index ) ); },
			}, __( 'Move up', 'taapr' ) ),
			el( c.Button, {
				variant: 'tertiary',
				size: 'small',
				isDestructive: true,
				onClick: function () { onChange( removeAt( list, index ) ); },
			}, __( 'Remove', 'taapr' ) )
		);
	}

	var ROW_STYLE = { marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e0e0e0' };

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var phrases = a.phrases || [];
		var links = a.links || [];
		var level = a.headingLevel === 2 ? 2 : 1;

		// Phrase shown in the canvas.
		var state = useState( 0 );
		var shown = Math.min( state[ 0 ], Math.max( 0, phrases.length - 1 ) );
		var show = state[ 1 ];

		var blockProps = be.useBlockProps( { className: 'reveal-heading-text' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.revealHeadingTextBlock && window.revealHeadingTextBlock.previewUrl;
			return url ? el( 'img', { src: url, alt: '', style: { display: 'block', width: '100%', height: 'auto' } } ) : null;
		}

		function setPhrases( list ) { set( { phrases: list } ); }
		function setLinks( list ) { set( { links: list } ); }
		function setLink( index, change ) {
			setLinks( replaceAt( links, index, Object.assign( {}, links[ index ], change ) ) );
		}
		function addPhrase() {
			setPhrases( phrases.concat( '' ) );
			show( phrases.length );
		}

		var phrasesPanel = el(
			c.PanelBody,
			{ title: __( 'Phrases', 'taapr' ), initialOpen: true },
			phrases.map( function ( phrase, i ) {
				return el(
					'div',
					{ key: i, style: ROW_STYLE },
					el( c.TextControl, {
						label: __( 'Phrase', 'taapr' ) + ' ' + ( i + 1 ),
						value: phrase,
						onFocus: function () { show( i ); },
						onChange: function ( v ) { setPhrases( replaceAt( phrases, i, v ) ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					rowActions( phrases, i, setPhrases )
				);
			} ),
			el( c.Button, { variant: 'secondary', onClick: addPhrase }, __( 'Add phrase', 'taapr' ) )
		);

		var linksPanel = el(
			c.PanelBody,
			{ title: __( 'Links', 'taapr' ), initialOpen: false },
			links.map( function ( link, i ) {
				return el(
					'div',
					{ key: i, style: ROW_STYLE },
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
						{ label: __( 'Link URL', 'taapr' ), __nextHasNoMarginBottom: true },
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
					rowActions( links, i, setLinks )
				);
			} ),
			el( c.Button, {
				variant: 'secondary',
				onClick: function () { setLinks( links.concat( { label: '', url: '', newTab: false } ) ); },
			}, __( 'Add link', 'taapr' ) )
		);

		var settingsPanel = el(
			c.PanelBody,
			{ title: __( 'Animation', 'taapr' ), initialOpen: false },
			el( c.RangeControl, {
				label: __( 'Reading time (seconds)', 'taapr' ),
				help: __( 'How long each phrase stays before the next one comes in. Only visible on the site.', 'taapr' ),
				value: a.interval,
				min: 1.5,
				max: 10,
				step: 0.5,
				onChange: function ( v ) { set( { interval: v || 3 } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} ),
			spacer(),
			el( c.ToggleControl, {
				label: __( 'Loop', 'taapr' ),
				help: __( 'Off: plays once and stays on the last phrase.', 'taapr' ),
				checked: a.loop !== false,
				onChange: function ( v ) { set( { loop: v } ); },
				__nextHasNoMarginBottom: true,
			} ),
			spacer(),
			el( c.SelectControl, {
				label: __( 'Headline level', 'taapr' ),
				help: __( 'Use H1 when this hero is the top of the page.', 'taapr' ),
				value: String( level ),
				options: [
					{ label: 'H1', value: '1' },
					{ label: 'H2', value: '2' },
				],
				onChange: function ( v ) { set( { headingLevel: parseInt( v, 10 ) === 2 ? 2 : 1 } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} )
		);

		// Toolbar: 1 2 3 … choose which phrase is shown in the canvas.
		var toolbar = el(
			be.BlockControls,
			{ group: 'block' },
			phrases.map( function ( phrase, i ) {
				return el( c.ToolbarButton, {
					key: i,
					label: __( 'Show phrase', 'taapr' ) + ' ' + ( i + 1 ),
					isPressed: i === shown,
					onClick: function () { show( i ); },
				}, String( i + 1 ) );
			} ),
			el( c.ToolbarButton, { label: __( 'Add phrase', 'taapr' ), onClick: addPhrase }, '+' )
		);

		return el(
			Fragment,
			null,
			toolbar,
			el( be.InspectorControls, null, phrasesPanel, linksPanel, settingsPanel ),
			el(
				'div',
				blockProps,
				// Same wrapper as render.php.
				el(
					'div',
					{ className: 'reveal-heading-text__inner' },
					phrases.length
						? el( be.RichText, {
							key: shown,
							tagName: 'h' + level,
							className: 'reveal-heading-text__title',
							value: toHtml( phrases[ shown ] ),
							allowedFormats: [],
							withoutInteractiveFormatting: true,
							disableLineBreaks: true,
							placeholder: __( 'Write a phrase', 'taapr' ),
							onChange: function ( v ) { setPhrases( replaceAt( phrases, shown, toText( v ) ) ); },
						} )
						: null,
					// Optional text. Empty: it only shows while the block is selected, and never on the site.
					a.text || props.isSelected
						? el( be.RichText, {
							tagName: 'p',
							className: 'reveal-heading-text__text',
							value: a.text || '',
							allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
							placeholder: __( 'Write a text (optional)', 'taapr' ),
							onChange: function ( v ) { set( { text: v } ); },
						} )
						: null,
					links.length
						? el(
							'ul',
							{ className: 'reveal-heading-text__links' },
							links.map( function ( link, i ) {
								return el(
									'li',
									{ key: i },
									el(
										'span',
										{ className: 'reveal-heading-text__link' },
										el( 'span', null, link.label || __( 'Link', 'taapr' ) ),
										el(
											'span',
											{ className: 'reveal-heading-text__arrow link-arrow', 'aria-hidden': true },
											el(
												'svg',
												{ xmlns: 'http://www.w3.org/2000/svg', width: 26, height: 8, fill: 'none', viewBox: '0 0 26 8' },
												el( 'path', { fill: 'currentColor', d: 'M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z' } )
											)
										)
									)
								);
							} )
						)
						: null
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/reveal-heading-text', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
