<?php
/**
 * The template for displaying archive pages
 *
 * @link https://developer.wordpress.org/themes/basics/template-hierarchy/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

get_header();

// $description = get_the_archive_description();

$top_post_id = (int) apply_filters( 'taapr_archive_work_top_post_id', 567 );

if ( $top_post_id ) {
	$top_post = new WP_Query( array(
		'p'                   => $top_post_id,
		'post_type'           => 'any',
		'post_status'         => 'publish',
		'posts_per_page'      => 1,
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
	) );

	if ( $top_post->have_posts() ) {
		while ( $top_post->have_posts() ) {
			$top_post->the_post();
			the_content();
		}
	}
	wp_reset_postdata();
}

?>

<?php if ( have_posts() ) : ?>

	<?php get_template_part( 'template-parts/archive/archive-work', get_theme_mod( 'display_excerpt_or_full_post', 'excerpt' ) ); ?>

	<?php /* ?>
	<header class="page-header alignwide">
		<?php the_archive_title( '<h1 class="page-title">', '</h1>' ); ?>
		<?php if ( $description ) : ?>
			<div class="archive-description"><?php echo wp_kses_post( wpautop( $description ) ); ?></div>
		<?php endif; ?>
	</header><!-- .page-header -->

	<?php while ( have_posts() ) : ?>
		<?php the_post(); ?>
		<?php get_template_part( 'template-parts/content/content', get_theme_mod( 'display_excerpt_or_full_post', 'excerpt' ) ); ?>
	<?php endwhile; ?>

	<?php taapr_the_posts_navigation(); ?>

	<?php */ ?>

<?php else : ?>
	<?php // get_template_part( 'template-parts/content/content-none' ); ?>
<?php endif; ?>

<?php
get_footer();
