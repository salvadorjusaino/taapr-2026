<?php
/**
 * Editor assets for the "taapr/expertise-list" block.
 *
 * Registers the editor script handle declared in block.json ("editorScript")
 * and passes the preview image URL to it. Must be loaded BEFORE
 * register_block_type() runs for this folder.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	$handle = 'taapr-expertise-list-editor';
	$file   = __DIR__ . '/editor.js';

	if ( wp_script_is( $handle, 'registered' ) || ! file_exists( $file ) ) {
		return;
	}

	// Works for blocks inside a theme or a plugin.
	$base_url = str_starts_with( wp_normalize_path( __DIR__ ), wp_normalize_path( get_theme_root() ) )
		? get_theme_root_uri() . substr( wp_normalize_path( __DIR__ ), strlen( wp_normalize_path( get_theme_root() ) ) )
		: plugins_url( '', __FILE__ );

	wp_register_script(
		$handle,
		$base_url . '/editor.js',
		array( 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element', 'wp-html-entities', 'wp-i18n' ),
		filemtime( $file ),
		true
	);

	// Preview image shown in the block inserter.
	wp_add_inline_script(
		$handle,
		'window.taaprExpertiseListBlock = ' . wp_json_encode( array( 'previewUrl' => $base_url . '/pattern.jpg' ) ) . ';',
		'before'
	);
}, 5 );
