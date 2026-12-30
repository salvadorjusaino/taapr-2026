<?php
/**
 * The header.
 *
 * This is the template that displays all of the <head> section and everything up until main.
 *
 * @link https://developer.wordpress.org/themes/basics/template-files/#template-partials
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */
global $post;

$mandatory = '';
$lenis_prevent = '';
/*
if ( is_front_page() || $post->post_name === 'contact' ) {
	$mandatory = 'h-svh snap-y snap-mandatory overflow-y-scroll scrollbar-hide'; // is-mandatory h-svh overflow-y-scroll
	$lenis_prevent = 'data-lenis-prevent';
}*/

?>
<!doctype html>
<html <?php language_attributes(); ?> <?php taapr_the_html_classes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<?php // get_template_part( 'template-parts/header/site-loader' ); ?>

<?php /* ?>
<!--<div id="page" class="site">-->
<?php */ ?>

	<?php get_template_part( 'template-parts/header/site-header' ); ?>

	<div id="content" class="site-content" <?php echo esc_attr($lenis_prevent); ?>>
		<?php /* ?>
		<div id="primary" class="content-area">-->
			<?php */ ?>
			<main id="main" class="site-main">
