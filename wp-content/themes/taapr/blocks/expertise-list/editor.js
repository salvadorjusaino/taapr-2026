( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var decode = wp.htmlEntities.decodeEntities;

	// Drawn here because the icon font is not loaded inside the editor canvas.
	var closeIcon = el(
		'svg',
		{ viewBox: '0 0 24 24', width: 14, height: 14, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 },
		el( 'path', { d: 'M7 7l10 10M17 7L7 17' } )
	);

	// Items are saved as plain text, and RichText works with HTML.
	function encode( text ) {
		return String( text ).replace( /&/g, '&amp;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' );
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var blockProps = be.useBlockProps( { className: 'expertise-list expertise-list--editor' } );

		// Inserter preview: show the design image instead of the live block.
		if ( a.preview ) {
			var url = window.taaprExpertiseListBlock && window.taaprExpertiseListBlock.previewUrl;
			return el( 'div', blockProps, url ? el( 'img', { src: url, alt: '', className: 'taapr-expertise-list-editor__preview' } ) : null );
		}

		// Version 1.0.0 saved one list per block, in "title" and "items". The first change moves it to "lists".
		var lists = a.lists && a.lists.length ? a.lists : [ { title: a.title || '', items: a.items || [] } ];

		function setLists( next ) {
			set( { lists: next, title: '', items: [] } );
		}
		function setList( index, change ) {
			setLists( lists.map( function ( list, i ) { return i === index ? Object.assign( {}, list, change ) : list; } ) );
		}
		function addList() {
			setLists( lists.concat( { title: '', items: [ '' ] } ) );
		}
		function removeList( index ) {
			if ( lists.length <= 1 ) { return; }
			setLists( lists.filter( function ( list, i ) { return i !== index; } ) );
		}
		function moveList( index, step ) {
			var target = index + step;
			if ( target < 0 || target >= lists.length ) { return; }
			var copy = lists.slice();
			copy.splice( target, 0, copy.splice( index, 1 )[ 0 ] );
			setLists( copy );
		}
		function itemsOf( index ) {
			return lists[ index ].items || [];
		}
		function setItem( index, position, text ) {
			setList( index, { items: itemsOf( index ).map( function ( item, i ) { return i === position ? text : item; } ) } );
		}
		function removeItem( index, position ) {
			setList( index, { items: itemsOf( index ).filter( function ( item, i ) { return i !== position; } ) } );
		}
		// Adds an item and puts the cursor in it.
		function addItem( index, event ) {
			var row = event.currentTarget.closest( '.expertise-list__row' );
			setList( index, { items: itemsOf( index ).concat( '' ) } );
			setTimeout( function () {
				var fields = row ? row.querySelectorAll( '.expertise-list__item [contenteditable]' ) : [];
				if ( fields.length ) { fields[ fields.length - 1 ].focus(); }
			}, 50 );
		}

		var panels = lists.map( function ( list, i ) {
			return el(
				c.PanelBody,
				{ key: i, title: decode( list.title || '' ) || __( 'List', 'taapr' ) + ' ' + ( i + 1 ), initialOpen: i === 0 },
				el( c.TextControl, {
					label: __( 'Title', 'taapr' ),
					value: decode( list.title || '' ),
					onChange: function ( v ) { setList( i, { title: encode( v ) } ); },
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} ),
				el( 'div', { className: 'taapr-expertise-list-editor__spacer' } ),
				el( c.TextareaControl, {
					label: __( 'Items', 'taapr' ),
					help: __( 'One per line. You can paste the whole list or change its order here.', 'taapr' ),
					rows: 8,
					value: ( list.items || [] ).join( '\n' ),
					onChange: function ( v ) { setList( i, { items: v ? v.split( /\r?\n/ ) : [] } ); },
					__nextHasNoMarginBottom: true,
				} ),
				el(
					'div',
					{ className: 'taapr-expertise-list-editor__row' },
					el( c.Button, { size: 'small', icon: 'arrow-up-alt2', label: __( 'Move up', 'taapr' ), disabled: i === 0, onClick: function () { moveList( i, -1 ); } } ),
					el( c.Button, { size: 'small', icon: 'arrow-down-alt2', label: __( 'Move down', 'taapr' ), disabled: i === lists.length - 1, onClick: function () { moveList( i, 1 ); } } ),
					el( c.Button, { size: 'small', icon: 'trash', label: __( 'Remove list', 'taapr' ), isDestructive: true, disabled: lists.length <= 1, onClick: function () { removeList( i ); } } )
				)
			);
		} );

		var rows = lists.map( function ( list, i ) {
			var items = list.items || [];
			return el(
				'div',
				{ key: i, className: 'expertise-list__row' },
				el(
					'div',
					{ className: 'expertise-list__aside' },
					el(
						'h3',
						{ className: 'expertise-list__title' },
						el( be.RichText, {
							tagName: 'span',
							value: list.title || '',
							allowedFormats: [],
							placeholder: __( 'List title', 'taapr' ),
							onChange: function ( v ) { setList( i, { title: v } ); },
						} )
					)
				),
				el(
					'ul',
					{ className: 'expertise-list__items' },
					items.map( function ( item, n ) {
						return el(
							'li',
							{ key: n, className: 'expertise-list__item' },
							el( be.RichText, {
								tagName: 'span',
								value: encode( item ),
								allowedFormats: [],
								disableLineBreaks: true,
								placeholder: __( 'Item', 'taapr' ),
								onChange: function ( v ) { setItem( i, n, decode( v ) ); },
							} ),
							props.isSelected && el( 'button', { type: 'button', className: 'expertise-list-editor__button is-round', 'aria-label': __( 'Remove item', 'taapr' ), title: __( 'Remove item', 'taapr' ), onClick: function () { removeItem( i, n ); } }, closeIcon )
						);
					} )
				),
				( props.isSelected || ! items.length ) && el(
					'div',
					{ className: 'expertise-list__add' },
					el( 'button', { type: 'button', className: 'expertise-list-editor__button', onClick: function ( event ) { addItem( i, event ); } }, __( 'Add item', 'taapr' ) ),
					lists.length > 1 && el( 'button', { type: 'button', className: 'expertise-list-editor__button', onClick: function () { removeList( i ); } }, __( 'Remove list', 'taapr' ) )
				)
			);
		} );

		return el(
			Fragment,
			null,
			el(
				be.InspectorControls,
				null,
				panels,
				el( c.PanelBody, null, el( 'button', { type: 'button', className: 'expertise-list-editor__button', onClick: addList }, __( 'Add list', 'taapr' ) ) )
			),
			el(
				'div',
				blockProps,
				// Label and intro are optional: they show when they have text or the block is selected.
				( props.isSelected || a.eyebrow || a.intro ) && el(
					'div',
					{ className: 'expertise-list__head' },
					el( be.RichText, {
						tagName: 'p',
						className: 'expertise-list__eyebrow',
						value: a.eyebrow || '',
						allowedFormats: [],
						disableLineBreaks: true,
						placeholder: __( 'Label (optional)', 'taapr' ),
						onChange: function ( v ) { set( { eyebrow: v } ); },
					} ),
					el( be.RichText, {
						tagName: 'h2',
						className: 'expertise-list__intro',
						value: a.intro || '',
						allowedFormats: [ 'core/bold', 'core/italic' ],
						placeholder: __( 'Intro (optional)', 'taapr' ),
						onChange: function ( v ) { set( { intro: v } ); },
					} )
				),
				rows,
				props.isSelected && el(
					'div',
					{ className: 'expertise-list__add-list' },
					el( 'button', { type: 'button', className: 'expertise-list-editor__button', onClick: addList }, __( 'Add list', 'taapr' ) )
				)
			)
		);
	}

	wp.blocks.registerBlockType( 'taapr/expertise-list', {
		edit: Edit,

		// Dynamic block: markup comes from render.php.
		save: function () {
			return null;
		},
	} );
} )( window.wp );
