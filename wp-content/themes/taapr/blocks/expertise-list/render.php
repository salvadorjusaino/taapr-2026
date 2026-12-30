<?php
/**
 * Front-end render for the "taapr/expertise-list" block.
 *
 * One or more lists with their titles, and an optional label and intro above them.
 * initExpertiseList() (theme main.js) darkens the item that is level with the title on scroll.
 * Without JavaScript every item keeps the dark color.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed_text = array(
	'br'     => array(),
	'strong' => array(),
	'em'     => array(),
);

$eyebrow = trim( wp_strip_all_tags( (string) ( $attributes['eyebrow'] ?? '' ) ) );
$intro   = trim( wp_kses( (string) ( $attributes['intro'] ?? '' ), $allowed_text ) );

// Version 1.0.0 saved one list per block, in "title" and "items".
$saved = (array) ( $attributes['lists'] ?? array() );
if ( ! $saved ) {
	$saved = array(
		array(
			'title' => $attributes['title'] ?? '',
			'items' => $attributes['items'] ?? array(),
		),
	);
}

// Items are plain text. Empty items and empty lists are left out.
$lists = array();
foreach ( $saved as $list ) {
	$list  = (array) $list;
	$title = trim( wp_kses( (string) ( $list['title'] ?? '' ), $allowed_text ) );
	$items = array();
	foreach ( (array) ( $list['items'] ?? array() ) as $item ) {
		$item = is_string( $item ) ? trim( $item ) : '';
		if ( '' !== $item ) {
			$items[] = $item;
		}
	}
	if ( '' !== $title || $items ) {
		$lists[] = array(
			'title' => $title,
			'items' => $items,
		);
	}
}

if ( '' === $eyebrow && '' === $intro && ! $lists ) {
	return;
}
?>
<div class="expertise-list" data-expertise-list>
	<?php if ( '' !== $eyebrow || '' !== $intro ) : ?>
		<div class="expertise-list__head">
			<?php if ( '' !== $eyebrow ) : ?>
				<p class="expertise-list__eyebrow"><?php echo esc_html( html_entity_decode( $eyebrow, ENT_QUOTES, 'UTF-8' ) ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $intro ) : ?>
				<h2 class="expertise-list__intro"><?php echo $intro; // phpcs:ignore WordPress.Security.EscapeOutput ?></h2>
			<?php endif; ?>
		</div>
	<?php endif; ?>
	<?php foreach ( $lists as $list ) : ?>
		<div class="expertise-list__row" data-expertise-row>
			<div class="expertise-list__aside">
				<?php if ( '' !== $list['title'] ) : ?>
					<h3 class="expertise-list__title"><span><?php echo $list['title']; // phpcs:ignore WordPress.Security.EscapeOutput ?></span></h3>
				<?php endif; ?>
			</div>
			<?php if ( $list['items'] ) : ?>
				<ul class="expertise-list__items" role="list">
					<?php foreach ( $list['items'] as $item ) : ?>
						<li class="expertise-list__item" data-expertise-item><?php echo esc_html( $item ); ?></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
	<?php endforeach; ?>
</div>
