<?php

/*
Plugin Name: Featured Posts
Plugin URI:
Description: Plugin to make your posts, pages and custom post types Featured.
Version: 1.0.0
Author: Salvador Jusaino
Author URI: https://www.instagram.com/salvadorjusaino
License: GPL2
*/

define('__PVT_PLUGIN_PATH__',dirname(__FILE__));
define('__PVT_PLUGIN_URL__',plugin_dir_url( __FILE__ ));

require_once(__PVT_PLUGIN_PATH__.'/inc/classes/PVT_Plugin.php');

new PVT_Plugin();

// 1. Mostrar el campo en Apariencia > Menús.
add_action( 'wp_nav_menu_item_custom_fields', function ( $item_id ) {
	$value = get_post_meta( $item_id, '_label_hover', true );
	?>
	<p class="description description-wide">
		<label>Navigation Label Hover<br>
			<input type="text" class="widefat"
				name="label_hover[<?php echo esc_attr( $item_id ); ?>]"
				value="<?php echo esc_attr( $value ); ?>">
		</label>
	</p>
	<?php
} );

// 2. Guardar el valor al guardar el menú.
add_action( 'wp_update_nav_menu_item', function ( $menu_id, $item_id ) {
	if ( ! current_user_can( 'edit_theme_options' ) || ! isset( $_POST['label_hover'][ $item_id ] ) ) {
		return;
	}
	$value = sanitize_text_field( wp_unslash( $_POST['label_hover'][ $item_id ] ) );
	update_post_meta( $item_id, '_label_hover', $value );
}, 10, 2 );

// 3. Imprimir ambos textos en el sitio.
add_filter( 'nav_menu_item_title', function ( $title, $item ) {
	$hover = get_post_meta( $item->ID, '_label_hover', true );
	if ( ! $hover ) {
		return $title;
	}
	return '<span class="label-swap"><span class="label-default">' . $title
		. '</span><span class="label-hover">' . esc_html( $hover ) . '</span></span>';
}, 10, 2 );

// 4. Estilos del cambio de texto.
add_action( 'wp_head', function () {
	?>
	<style>
		.label-swap { display: inline-grid; }
		.label-swap > span { grid-area: 1 / 1; white-space: nowrap; transition: opacity .2s; }
		.label-hover,
		a:hover .label-default,
		a:focus-visible .label-default { opacity: 0; }
		a:hover .label-hover,
		a:focus-visible .label-hover { opacity: 1; }
	</style>
	<?php
} );
