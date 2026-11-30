<?php
/**
 * The template for displaying the footer
 *
 * Contains the closing of the #content div and all content after.
 *
 * @link https://developer.wordpress.org/themes/basics/template-files/#template-partials
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0  snap-start snap-always
 */

global $post;

$current = get_post_meta( $post->ID ?? 0, 'pvt_background_footer', true );
if ( empty( $current ) ) {
	$current = 'light';
}

if ( is_archive() ) {
	$current = 'dark';
}

?>

				<?php // get_template_part( 'template-parts/footer/footer-widgets' ); ?>

				<footer id="footer" class="site-footer footer-<?php echo esc_attr( $current ); ?>"> <!-- Agregar esta class  snap-start -->

					<?php if( !is_404() ): ?>
					<?php get_template_part( 'template-parts/footer/tab-layout' ); ?>
					<?php endif; ?>

					<?php if ( has_nav_menu( 'footer' ) ) : ?>
						<nav aria-label="<?php esc_attr_e( 'Secondary menu', 'taapr' ); ?>" class="footer-navigation">
							<ul class="footer-nav__ul">
								<?php
								wp_nav_menu(
									array(
										'theme_location' => 'footer',
										'items_wrap'     => '%3$s',
										'link_class'      => 'footer-nav__link',
										'container'      => false,
										'depth'          => 1,
										'link_before'    => '<span>',
										'link_after'     => '</span>',
										'fallback_cb'    => false,
										'walker'         => new Walker_Footer_Menu(),
									)
								);
								?>
							</ul>
						</nav>
					<?php endif; ?>
				</footer>

			<?php /* <!--</div>--><!-- #page --> */ ?>

			</main>

			<div data-cursor="" class="cursor">
				<div class="cursor-bubble">
					<div class="cursor-dot"></div>
					<span data-cursor-text-target="" class="cursor-bubble__text">Hello TAAPR</span>
				</div>
			</div>

			<?php /* ?>
		</div><!-- #primary -->
	<?php */ ?>
	</div>

<?php wp_footer(); ?>

</body>
</html>
