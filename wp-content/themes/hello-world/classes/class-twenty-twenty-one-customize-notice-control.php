<?php
/**
 * Customize API: taapr_Customize_Notice_Control class
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

/**
 * Customize Notice Control class.
 *
 * @since TAA | PR 1.0
 *
 * @see WP_Customize_Control
 */
class taapr_Customize_Notice_Control extends WP_Customize_Control {
	/**
	 * The control type.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @var string
	 */
	public $type = 'twenty-twenty-one-notice';

	/**
	 * Renders the control content.
	 *
	 * This simply prints the notice we need.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @return void
	 */
	public function render_content() {
		?>
		<div class="notice notice-warning">
			<p><?php esc_html_e( 'To access the Dark Mode settings, select a light background color.', 'taapr' ); ?></p>
			<p><a href="<?php echo esc_url( __( 'https://wordpress.org/documentation/article/twenty-twenty-one/#dark-mode-support', 'taapr' ) ); ?>">
				<?php esc_html_e( 'Learn more about Dark Mode.', 'taapr' ); ?>
			</a></p>
		</div><!-- .notice -->
		<?php
	}
}
