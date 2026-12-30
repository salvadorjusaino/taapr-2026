( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useState = wp.element.useState;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;

	var MAX_TABS = 6;
	var MIN_TABS = 2;

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var tabs = a.tabs || [];
		var state = useState( 0 );
		var active = Math.max( 0, Math.min( state[ 0 ], tabs.length - 1 ) );
		var setActive = state[ 1 ];
		var current = tabs[ active ] || {};
		var blockProps = be.useBlockProps( { className: 'tabs' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.taaprTabsBlock && window.taaprTabsBlock.previewUrl;
			return el( 'div', blockProps, url ? el( 'img', { src: url, alt: '', className: 'taapr-tabs-editor__preview' } ) : null );
		}

		function setTab( index, change ) {
			set( { tabs: tabs.map( function ( tab, i ) { return i === index ? Object.assign( {}, tab, change ) : tab; } ) } );
		}
		function addTab() {
			if ( tabs.length >= MAX_TABS ) { return; }
			set( { tabs: tabs.concat( { title: '', text: '' } ) } );
			setActive( tabs.length );
		}
		function removeTab( index ) {
			if ( tabs.length <= MIN_TABS ) { return; }
			set( { tabs: tabs.filter( function ( tab, i ) { return i !== index; } ) } );
			if ( index < active ) { setActive( active - 1 ); }
		}
		function moveTab( index, step ) {
			var target = index + step;
			if ( target < 0 || target >= tabs.length ) { return; }
			var copy = tabs.slice();
			copy.splice( target, 0, copy.splice( index, 1 )[ 0 ] );
			set( { tabs: copy } );
			setActive( target );
		}

		var tabsPanel = el(
			c.PanelBody,
			{ title: __( 'Tabs', 'taapr' ), initialOpen: true },
			tabs.map( function ( tab, i ) {
				return el(
					'div',
					{ key: i, className: 'taapr-tabs-editor__item' },
					el( c.TextControl, {
						label: __( 'Tab', 'taapr' ) + ' ' + ( i + 1 ),
						value: tab.title || '',
						onFocus: function () { setActive( i ); },
						onChange: function ( v ) { setTab( i, { title: v } ); },
						__nextHasNoMarginBottom: true,
						__next40pxDefaultSize: true,
					} ),
					el(
						'div',
						{ className: 'taapr-tabs-editor__row' },
						el( c.Button, { size: 'small', icon: 'arrow-up-alt2', label: __( 'Move up', 'taapr' ), disabled: i === 0, onClick: function () { moveTab( i, -1 ); } } ),
						el( c.Button, { size: 'small', icon: 'arrow-down-alt2', label: __( 'Move down', 'taapr' ), disabled: i === tabs.length - 1, onClick: function () { moveTab( i, 1 ); } } ),
						el( c.Button, { size: 'small', icon: 'trash', label: __( 'Remove', 'taapr' ), isDestructive: true, disabled: tabs.length <= MIN_TABS, onClick: function () { removeTab( i ); } } )
					)
				);
			} ),
			el( c.Button, { variant: 'secondary', disabled: tabs.length >= MAX_TABS, onClick: addTab }, __( 'Add tab', 'taapr' ) )
		);

		var settingsPanel = el(
			c.PanelBody,
			{ title: __( 'Settings', 'taapr' ), initialOpen: false },
			el( c.SelectControl, {
				label: __( 'Reveal text', 'taapr' ),
				value: a.reveal,
				options: [
					{ label: __( 'By lines', 'taapr' ), value: 'lines' },
					{ label: __( 'By words', 'taapr' ), value: 'words' },
					{ label: __( 'By characters', 'taapr' ), value: 'chars' },
				],
				onChange: function ( v ) { set( { reveal: v } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} ),
			el( 'div', { className: 'taapr-tabs-editor__spacer' } ),
			el( c.TextControl, {
				label: __( 'Accessibility label (aria-label)', 'taapr' ),
				value: a.label || '',
				onChange: function ( v ) { set( { label: v } ); },
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} )
		);

		return el(
			Fragment,
			null,
			el( be.InspectorControls, null, tabsPanel, settingsPanel ),
			el(
				'div',
				blockProps,
				el(
					'div',
					{ className: 'tabs__inner' },
					el(
						'div',
						{ className: 'bct bct--editor' },
						// The key gives each tab its own field.
						el( be.RichText, {
							key: active,
							tagName: 'p',
							className: 'bct__text',
							value: current.text || '',
							allowedFormats: [ 'core/bold', 'core/italic', 'core/link' ],
							placeholder: __( 'Text of this tab', 'taapr' ),
							onChange: function ( v ) { setTab( active, { text: v } ); },
						} ),
						el(
							'div',
							{ className: 'bct__nav' },
							el(
								'div',
								{ className: 'bct__list' },
								tabs.map( function ( tab, i ) {
									return el(
										'div',
										{
											key: i,
											className: 'bct__tab' + ( i === active ? ' is-active' : '' ),
											onClick: function () { setActive( i ); },
											onFocus: function () { setActive( i ); },
										},
										el( be.RichText, {
											tagName: 'span',
											value: tab.title || '',
											allowedFormats: [],
											withoutInteractiveFormatting: true,
											disableLineBreaks: true,
											placeholder: __( 'Tab', 'taapr' ) + ' ' + ( i + 1 ),
											onChange: function ( v ) { setTab( i, { title: v } ); },
										} )
									);
								} )
							)
						)
					)
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/tabs', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
