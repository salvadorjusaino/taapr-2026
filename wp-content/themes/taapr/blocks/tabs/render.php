<?php
/**
 * Render del bloque taapr/tabs.
 *
 * @var array $attributes Atributos del bloque.
 */

$tabs = ( isset( $attributes['tabs'] ) && is_array( $attributes['tabs'] ) ) ? array_values( $attributes['tabs'] ) : array();
if ( ! $tabs ) {
	return;
}

$label  = ! empty( $attributes['label'] ) ? $attributes['label'] : __( 'Tabs', 'taapr' );
$reveal = ( isset( $attributes['reveal'] ) && in_array( $attributes['reveal'], array( 'lines', 'words', 'chars' ), true ) )
	? $attributes['reveal']
	: 'lines';

// Ids únicos por instancia, para poder usar el bloque varias veces en la misma página
$uid = wp_unique_id( 'bct-' );

$allowed_text = array(
	'br'     => array(),
	'strong' => array(),
	'b'      => array(),
	'em'     => array(),
	'i'      => array(),
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
);

$wrapper = get_block_wrapper_attributes( array( 'class' => 'section-content-tabs' ) );

?>

<section class="default-section">
	<div class="section-wrapper snap-start">
        <div class="section-content">
			<div <?php echo $wrapper; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
				<div class="bct" data-bouncy-tabs>

					<!-- Swiper Tabs -->
                    <div id="swiper-tabs-block-<?php echo esc_attr( $uid ); ?>" class="swiper swiper-tabs swiper-tabs-block" data-tabs="wrapper">
                        <div class="swiper-wrapper">
							<?php foreach ( $tabs as $i => $tab ) : $active = ( 0 === $i ); ?>
                            <div class="swiper-slide">
                                <p class="bct__text" data-bct-item data-split="heading" data-split-reveal="<?php echo esc_attr( $reveal ); ?>"><?php echo wp_kses( isset( $tab['text'] ) ? $tab['text'] : '', $allowed_text ); ?></p>
                            </div>
							<?php endforeach; ?>
                        </div>
                        <div class="swiper-button-next"></div>
                        <div class="swiper-button-prev"></div>
                        <div class="swiper-pagination"></div>
                    </div>

					<div class="bct__nav" role="tablist" aria-label="<?php echo esc_attr( $label ); ?>">
						<span class="bct__indicator" data-bct-indicator aria-hidden="true"></span>
						<?php foreach ( $tabs as $i => $tab ) : $active = ( 0 === $i ); ?>
							<button type="button" class="bct__tab<?php echo $active ? ' is-active' : ''; ?>" role="tab" id="<?php echo esc_attr( "{$uid}-tab-{$i}" ); ?>" aria-controls="<?php echo esc_attr( "{$uid}-panel-{$i}" ); ?>" aria-selected="<?php echo $active ? 'true' : 'false'; ?>" tabindex="<?php echo $active ? '0' : '-1'; ?>" data-bct-tab>
								<span><?php echo esc_html( wp_strip_all_tags( isset( $tab['title'] ) ? $tab['title'] : '' ) ); ?></span>
							</button>
						<?php endforeach; ?>
					</div>
				</div>
			</div>
        </div>
    </div>
</section>