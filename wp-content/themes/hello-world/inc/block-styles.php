<?php
/**
 * Block Styles
 *
 * @link https://developer.wordpress.org/reference/functions/register_block_style/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

if ( function_exists( 'register_block_style' ) ) {
	/**
	 * Registers block styles.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @return void
	 */
	function taapr_register_block_styles() {
		// Columns: Overlap.
		register_block_style(
			'core/columns',
			array(
				'name'  => 'taapr-columns-overlap',
				'label' => esc_html__( 'Overlap', 'taapr' ),
			)
		);

		// Cover: Borders.
		register_block_style(
			'core/cover',
			array(
				'name'  => 'taapr-border',
				'label' => esc_html__( 'Borders', 'taapr' ),
			)
		);

		// Group: Borders.
		register_block_style(
			'core/group',
			array(
				'name'  => 'taapr-border',
				'label' => esc_html__( 'Borders', 'taapr' ),
			)
		);

		// Image: Borders.
		register_block_style(
			'core/image',
			array(
				'name'  => 'taapr-border',
				'label' => esc_html__( 'Borders', 'taapr' ),
			)
		);

		// Image: Frame.
		register_block_style(
			'core/image',
			array(
				'name'  => 'taapr-image-frame',
				'label' => esc_html__( 'Frame', 'taapr' ),
			)
		);

		// Latest Posts: Dividers.
		register_block_style(
			'core/latest-posts',
			array(
				'name'  => 'taapr-latest-posts-dividers',
				'label' => esc_html__( 'Dividers', 'taapr' ),
			)
		);

		// Latest Posts: Borders.
		register_block_style(
			'core/latest-posts',
			array(
				'name'  => 'taapr-latest-posts-borders',
				'label' => esc_html__( 'Borders', 'taapr' ),
			)
		);

		// Media & Text: Borders.
		register_block_style(
			'core/media-text',
			array(
				'name'  => 'taapr-border',
				'label' => esc_html__( 'Borders', 'taapr' ),
			)
		);

		// Separator: Thick.
		register_block_style(
			'core/separator',
			array(
				'name'  => 'taapr-separator-thick',
				'label' => esc_html__( 'Thick', 'taapr' ),
			)
		);

		// Social icons: Dark gray color.
		register_block_style(
			'core/social-links',
			array(
				'name'  => 'taapr-social-icons-color',
				'label' => esc_html__( 'Dark gray', 'taapr' ),
			)
		);
	}
	add_action( 'init', 'taapr_register_block_styles' );
}
