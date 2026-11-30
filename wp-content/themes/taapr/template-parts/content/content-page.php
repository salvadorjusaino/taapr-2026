<?php
/**
 * Template part for displaying page content in page.php
 *
 * @link https://developer.wordpress.org/themes/basics/template-hierarchy/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

?>

<?php the_content(); ?>

<?php

/**
 * Get related posts for the current page
 * @return array List of related posts for the current page
 * @param int $post_id The ID of the current page
*/

$post_id = get_the_ID();
$relations = get_post_meta( $post_id, 'crp_relations_to', true );
	
if( $relations ):
?>

<div class="wp-block-group wp-block-group-related-posts" data-page="<?php echo esc_attr( $post_id ); ?>">
    <div class="work">
        <header class="work__header">
            <p class="work__eyebrow">Selected work</p>
            <h2 class="work__lead">Discover our approach in action</h2>
        </header>
        <div class="work__swiper-wrapper">
            <div class="swiper work-swiper">
                <div class="swiper-wrapper">
                    <?php foreach( $relations as $related ): ?>
                    <div class="swiper-slide">
                        <a class="card" href="<?php echo get_permalink( $related['id'] ); ?>" data-cursor-hover="true" data-cursor-text="<?php echo get_the_title( $related['id'] ); ?>">
                            <div class="card__media"><?php echo get_the_post_thumbnail( $related['id'], 'full', array( 'loading' => 'lazy', 'style' => 'height: 100%;' ) ); ?></div>
                            <p class="card__caption"><?php echo get_the_title( $related['id'] ); ?></p>
                        </a>
                    </div>
                    <?php endforeach; ?>
                    <?php foreach( $relations as $related ): ?>
                    <div class="swiper-slide">
                        <a class="card" href="<?php echo get_permalink( $related['id'] ); ?>" data-cursor-hover="true" data-cursor-text="<?php echo get_the_title( $related['id'] ); ?>">
                            <div class="card__media"><?php echo get_the_post_thumbnail( $related['id'], 'full', array( 'loading' => 'lazy', 'style' => 'height: 100%;' ) ); ?></div>
                            <p class="card__caption"><?php echo get_the_title( $related['id'] ); ?></p>
                        </a>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>
        <div class="work__cta">
            <ul class="wp-block-list">
                <li class="btn-arrow ">
                    <a data-underline-link="" href="<?php echo esc_url( home_url( '/work' ) ); ?>">View all our case studies</a>
                </li>
            </ul>
        </div>
    </div>
</div>

<div class="wp-block-group wp-block-separator"></div>

<?php endif; ?>
