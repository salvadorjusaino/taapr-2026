<?php
/**
 * Displays the site navigation.
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

?>

<?php if ( has_nav_menu( 'primary' ) ) : ?>

	<?php
		wp_nav_menu(
				array(
					'theme_location'  => 'primary',
					'menu_class'      => 'twostep-nav__ul',
					'container_class' => 'twostep-nav__info',
					'items_wrap'      => '<ul id="primary-menu" class="%2$s">%3$s</ul>',
					'link_class'      => 'twostep-nav__link',
					'orderby' 		  => 'menu_order',
					'depth' 		  => 1,
					'fallback_cb'     => true,
					'walker'          => new Walker_Main_Menu(),
				)
			);
	?>
	<!-- #site-navigation -->
<?php endif; ?>
