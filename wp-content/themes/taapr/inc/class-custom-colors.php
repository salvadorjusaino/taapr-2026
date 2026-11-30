<?php
/**
 * Custom Colors Class
 *
 * @package WordPress
 * @subpackage TAA | PR
 * @since TAA | PR 1.0
 */

/**
 * This class is in charge of color customization via the Customizer.
 */
class Custom_CSS_Editor {

	/**
	 * Instantiate the object.
	 *
	 * @access public
	 *
	 * @since Luxeicon 1.0
	 */
	public function __construct() {

		// Enqueue color variables for editor.
		add_action( 'enqueue_block_editor_assets', array( $this, 'editor_custom_color_variables' ));

	}

	/**
	 * Editor custom color variables.
	 *
	 * @access public
	 *
	 * @since Luxeicon 1.0
	 *
	 * @return void
	 */
	public function editor_custom_color_variables() {

		//wp_enqueue_style('admin-styles', 'https://use.typekit.net/ndp4yek.css');
		// wp_enqueue_style( 'typekit', 'https://use.typekit.net/ndp4yek.css', array(), wp_get_theme()->get( 'Version' ) );

		wp_enqueue_style(
			'taapr-custom-color-overrides',
			get_theme_file_uri( 'assets/css/custom-color-overrides.css' ),
			array(),
			(string) filemtime( get_theme_file_path( 'assets/css/custom-color-overrides.css' ) )
		);

		wp_enqueue_style(
			'taapr-custom-patterns',
			get_theme_file_uri( 'assets/css/custom-patterns.css' ),
			array(),
			(string) filemtime( get_theme_file_path( 'assets/css/custom-patterns.css' ) )
		);
	}

}
