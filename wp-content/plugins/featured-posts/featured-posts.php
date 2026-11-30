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
