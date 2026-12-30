<?php
/**
 * TAA | PR: restrict the block inserter to TAA | PR blocks.
 *
 * Only taapr/* blocks (picked up automatically, including future ones)
 * plus a short, editable list of core blocks are shown in the inserter.
 * Also removes the core block patterns and the remote pattern directory
 * so the Patterns tab does not offer WordPress defaults.
 *
 * Usage (functions.php):
 *   require_once get_template_directory() . '/blocks/allowed-blocks.php';
 *
 * Note: existing content that already uses a hidden block keeps rendering
 * on the front end; the block just can't be inserted again.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Core blocks that stay available next to the TAA | PR blocks.
 * Leave the array empty to hide every core block.
 * core/list-item is required for core/list to work.
 */
function taapr_allowed_core_blocks() {
	return apply_filters( 'taapr_allowed_core_blocks', array(
		/*'core/paragraph',
		'core/heading',
		'core/list',*/
		// 'core/shortcode',
	) );
}

add_filter( 'allowed_block_types_all', function ( $allowed, $context ) {
	// Keep the Site Editor untouched so templates and template parts keep working.
	if ( isset( $context->name ) && 'core/edit-site' === $context->name ) {
		return $allowed;
	}

	$taapr = array();
	foreach ( WP_Block_Type_Registry::get_instance()->get_all_registered() as $name => $block ) {
		if ( 0 === strpos( $name, 'taapr/' ) ) {
			$taapr[] = $name;
		}
	}

	return array_values( array_unique( array_merge( $taapr, taapr_allowed_core_blocks() ) ) );
}, 100, 2 );

// Remove the core block patterns and the remote pattern directory.
add_action( 'after_setup_theme', function () {
	remove_theme_support( 'core-block-patterns' );
}, 100 );
add_filter( 'should_load_remote_block_patterns', '__return_false' );
