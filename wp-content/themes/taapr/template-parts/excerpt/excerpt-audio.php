<?php
/**
 * Shows the appropriate content for the Audio post format.
 *
 * @link https://developer.wordpress.org/themes/basics/template-hierarchy/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

$content = get_the_content();

if ( has_block( 'core/audio', $content ) ) {
	taapr_print_first_instance_of_block( 'core/audio', $content );
} elseif ( has_block( 'core/embed', $content ) ) {
	taapr_print_first_instance_of_block( 'core/embed', $content );
} else {
	taapr_print_first_instance_of_block( 'core-embed/*', $content );
}

// Add the excerpt.
the_excerpt();
