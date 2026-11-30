<?php if (empty(get_option('rental_url_var'))) { ?>
  <div style="border: red 1px solid; padding: 20px; margin: 20px 0;"><p><strong><?php _e('Warning:', 'pr-retailcatalog'); ?></strong><?php _e('The URL below isn\'t setup. Please follow the steps below.', 'pr-retailcatalog'); ?></p></div>
<?php } ?>
<h2><?php _e('How To Use', 'pr-retailcatalog'); ?></h2>
<p><?php _e('There are four steps to follow:', 'pr-retailcatalog'); ?></p>
<ol>
  <li>
<?php _e('Catalog: Add this shortcode to any new or existing page to display the catalog content.', 'pr-retailcatalog'); ?><br/>
<strong><?php _e('Shortcode: [pr_catalog]', 'pr-retailcatalog'); ?></strong></li>
<li>
<?php _e('Cart: Add this shortcode to any new or existing page to display the cart content.', 'pr-retailcatalog'); ?><br/>
<strong><?php _e('Shortcode: [pr_reviewcart]', 'pr-retailcatalog'); ?></strong></li>
<li>
<?php _e('Checkout: Add this shortcode to any new or existing page to display the checkout content.', 'pr-retailcatalog'); ?><br/>
<strong><?php _e('Shortcode: [pr_checkout]', 'pr-retailcatalog'); ?></strong></li>
<li><?php _e('Set the URL for fetching the catalog data in the form below. This URL is provided by Rental Hosting Support Team.', 'pr-retailcatalog'); ?></li>
</ol>
<form method="post" action="options.php">
    <?php settings_fields( 'rental-url-settings' ); ?>
    <?php do_settings_sections( 'rental-url-settings' ); ?>
    <label>Rental URL</label>
    <input type="text" name="rental_url_var" value="<?php echo esc_attr( get_option('rental_url_var') ); ?>" />
    <?php submit_button(); ?>
</form>

<h2><?php _e('Trouble Shooting Tips', 'pr-retailcatalog'); ?></h2>
<ul>
  <li>
<?php _e('In the WP admin, go to Settings > Permalinks, the click the Save Changes button. This action will flush the cache.', 'pr-retailcatalog'); ?></li>
</ul>
