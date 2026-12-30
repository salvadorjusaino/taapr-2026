<?php
/**
 * Template part: "Archive Work" (listado de proyectos con filtro por categoría).
 *
 * Uso: dentro de archive.php, en lugar del loop habitual:
 *
 *   get_template_part( 'template-parts/archive-work' );
 *
 * Usa la consulta principal del archivo (have_posts / the_post), así que respeta la paginación,
 * la categoría o el término que se esté visitando y cualquier pre_get_posts que ya tengas.
 *
 * Estructura que pinta:
 *   section.archive-work
 *     header.archive-work__intro
 *       p.archive-work__eyebrow
 *       h1.archive-work__title
 *       nav.archive-work__filter > p.archive-work__filter-label + ul.archive-work__chips > li > a.archive-work__chip
 *     ul.archive-work__grid
 *       li.archive-work__item > a.archive-work__card
 *         span.archive-work__media > img
 *         span.archive-work__caption
 *     nav.archive-work__pagination
 *
 * Los filtros son enlaces normales a la página de cada término (rastreables por Google, sin JavaScript).
 * Estilos: archive-work.css (hay que encolarlo, ver el comentario al final del archivo).
 */

// Taxonomía que se usa como filtro. Cámbiala por la tuya (por ejemplo 'project_category').
$archive_work_taxonomy = apply_filters( 'taapr_archive_work_taxonomy', 'category' );

// Término activo (si se está viendo el archivo de un término de esa taxonomía).
$queried     = get_queried_object();
$active_term = ( $queried instanceof WP_Term && $queried->taxonomy === $archive_work_taxonomy ) ? (int) $queried->term_id : 0;

$parent_slug = apply_filters( 'taapr_archive_work_parent_slug', 'stories' );
$parent_term = get_term_by( 'slug', $parent_slug, $archive_work_taxonomy );

$terms = array();
if ( $parent_term instanceof WP_Term ) {
	$terms = get_terms(
		array(
			'taxonomy'   => $archive_work_taxonomy,
			'parent'     => (int) $parent_term->term_id,
			'hide_empty' => false,
		)
	);
}

if ( is_wp_error( $terms ) ) {
	$terms = array();
}
?>
<section class="archive-work">
	<header class="archive-work__intro">
		<p class="archive-work__eyebrow">
            <a class="archive-work__eyebrow-link btn-animate-chars" href="<?php echo esc_url( home_url( '/work' ) ); ?>">
                <span data-button-animate-chars="" class="btn-animate-chars__text"><?php esc_html_e( 'Our Work', 'taapr' ); ?></span>
            </a>
        </p>

		<h1 class="archive-work__title">
			<?php esc_html_e( 'Explore an archive', 'taapr' ); ?>
			<br class="archive-work__break" />
			<?php esc_html_e( 'of our work & projects', 'taapr' ); ?>
		</h1>

		<?php if ( $terms ) : ?>
			<nav class="archive-work__filter" aria-label="<?php esc_attr_e( 'Filter by category', 'taapr' ); ?>">
				<p class="archive-work__filter-label"><?php esc_html_e( 'Filter by category:', 'taapr' ); ?></p>

				<ul class="archive-work__chips">
					<?php foreach ( $terms as $term ) : ?>
						<?php $is_active = ( (int) $term->term_id === $active_term ); ?>
						<li class="archive-work__chip-item">
							<a
								class="archive-work__chip<?php echo $is_active ? ' is-active' : ''; ?> btn-animate-chars"
								href="<?php echo esc_url( get_term_link( $term ) ); ?>"
								<?php echo $is_active ? 'aria-current="page"' : ''; ?>>
                                <span data-button-animate-chars="" class="btn-animate-chars__text"><?php echo esc_html( $term->name ); ?></span>
                            </a>
						</li>
					<?php endforeach; ?>
				</ul>
			</nav>
		<?php endif; ?>
	</header>

	<?php if ( have_posts() ) : ?>
		<ul class="archive-work__grid">
			<?php
			while ( have_posts() ) :
				the_post();
				?>
				<li class="archive-work__item">
					<a class="archive-work__card" href="<?php the_permalink(); ?>">
						<div class="archive-work__media">
							<?php

							$source = get_post_meta( get_the_ID(), 'rsfv_source', true );
							$video_id = get_post_meta( get_the_ID(), 'rsfv_featured_video', true ); 

							if( $source && $video_id ):
								echo do_shortcode( '[rsfv_by_postid post_id="' . get_the_ID() . '"]' );
							else:
							
							if ( has_post_thumbnail() ) {

								// El tamaño real lo escala CSS (object-fit: cover); "sizes" refleja 2, 3 o 5 columnas.
								/*the_post_thumbnail(
									'large',
									array(
										'class'    => 'archive-work__image',
										'alt'      => '',
										'sizes'    => '(max-width: 767px) 46vw, (max-width: 991px) 31vw, 19vw',
										'loading'  => 'lazy',
										'decoding' => 'async',
									)
								);*/

                                $post_id = get_the_ID();
								taapr_the_featured_image_full( $post_id, 'archive-work__image' );
							}

							endif;
							?>
						</div>
						<span class="archive-work__caption"><?php the_title(); ?></span>
					</a>
				</li>
			<?php endwhile; ?>
		</ul>

		<?php
		the_posts_pagination(
			array(
				'mid_size'  => 1,
				'prev_text' => esc_html__( 'Previous', 'taapr' ),
				'next_text' => esc_html__( 'Next', 'taapr' ),
				'class'     => 'archive-work__pagination',
			)
		);
		?>
	<?php else : ?>
		<p class="archive-work__empty"><?php esc_html_e( 'No projects found.', 'taapr' ); ?></p>
	<?php endif; ?>
</section>
