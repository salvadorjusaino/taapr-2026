<?php
/**
 * @author    Ramon Fincken http://www.mijnpress.nl
 *
 * Feel free to use the framework file included in this plugin.
 * It is open source and free to use.
 *
 * ------------------------------------------------------------------
 *
 * Example class to create your own framework:
 *
 *
 * // @author Yourname http://yoururl
 * class my_framework extends mijnpress_plugin_framework
 * {
 *
 * }
 *
 * For more info visit http://www.mijnpress.nl/blog/plugin-framework/
 * ------------------------------------------------------------------
 *
 * Version info
 * 1.0
 * First release
 * Submenu, credits, get plugin url, show main/sidebar
 *
 *
 * 1.3.1
 * Modified: addPluginSubMenu
 * Added: New plugins
 *
 * 1.3.2
 * Added: New plugins
 *
 * 1.3.3
 * Added: Plugin support url
 *
 * 1.4
 * Changed: is_admin as this gives problems on multisite installs
 *
 * 1.4.1
 * Added: New plugins
 *
 * 1.5
 * Changed: credits
 *
 * 1.5.1
 * Added: return functions
 *
 * 2.0.0
 * Changed: better PHP
 * ------------------------------------------------------------------
 *
 */

/**
* Base class for plugin framework usage, backend-/gui-based.
* @author     Ramon Fincken, http://www.mijnpress.nl
*/
class mijnpress_plugin_framework
{
    var $showcredits = true;
    var $showcredits_fordevelopers = true;


    /**
     * Left menu display in Plugin menu
     * @author     Ramon Fincken
     */
    function addPluginSubMenu( $title, $function, $file, $capability = 10, $where = "plugins.php" ) {
    	add_submenu_page( $where, $title, $title, 'manage_options', $file, $function );
    }

    /**
    * Extra info at plugin page
    * @author     Ramon Fincken
    */
    function addPluginContent($filename,$links, $file, $config_url = NULL)
    {
	if( $file == $filename ) {
		if( $config_url ) {
			$links[] = '<a href="'.$config_url.'">' . __('Settings') . '</a>';
		}

		$links[] = '<a href="#">' . __('Support') . '</a>';
	}
        return $links;
    }

    // To implement later
    function refresh_rewrite()
    {
    	if(isset($_GET['rwflush']))
		{
			global $wp_rewrite;
			$wp_rewrite->flush_rules();
		}
    }

    function disable_social($type = 'sociable')
    {
    	if($type == 'sociable')
    	{
    		remove_filter( 'the_content', 'auto_sociable' );
    	}
    	if($type == '1click')
    	{
    		remove_filter ( 'the_content', 'lacands_wp_filter_post_content');
    	}
    }

    /**
     * Checks if user is admin or has plugin caps.
     */
	public static function is_admin()
	{
		require_once(ABSPATH . WPINC . '/pluggable.php');
		return current_user_can( 'manage_options' );
	}

    /**
     * Show default message as infobox
     * @author     Ramon Fincken
     * @param $msg
     * @return void
     */
    function show_message($msg)
    {
        echo '<div id="message" class="updated fade">';
        echo $msg;
        echo '</div>';
    }

    /**
     * Start main div for plugin page
     * @author     Ramon Fincken
     * @return void
     */
    function content_start()
    {
        echo '<div style="width:75%; float: left;">';
    }

    /**
     * End main div for plugin page, show sidebar div with credits
     * @author     Ramon Fincken
     * @return void
     */
    function content_end()
    {
        if($this->showcredits)
        {

        }
        echo '</div>';
        echo '<div style="width:20%; float: right; margin-right: 10px;">';
        $this->showcredits();
        echo '</div>';

        echo '<div style="clear: both;"></div>';
    }

    function return_zero()
    {
    	return 0;
    }

    function return_false()
    {
    	return false;
    }

    function return_true()
    {
    	return true;
    }

    /**
     * Shows credits or info for developers
     * @author     Ramon Fincken
     * @return void
     */
    function showcredits()
    {
        if($this->showcredits)
        {
            mijnpress_plugin_framework_showcredits($this->plugin_title,$this->all_plugins);
        }
        if($this->showcredits_fordevelopers)
        {
            mijnpress_plugin_framework_showcredits_framework();
        }

    }

    /**
     * Generating the url for current Plugin
     *
     * @param String $path
     * @return String
     */
    function get_plugin_url($path = '',$file = __FILE__) {
       global $wp_version;

       if (version_compare($wp_version, '2.8', '<')) { // Using WordPress 2.7
          $folder = dirname(plugin_basename($file));
          if ('.' != $folder)
         $path = path_join(ltrim($folder, '/'), $path);
          return plugins_url($path);
       }
       return plugins_url($path, $file);
    }
}




// Keep these functions below class because we use plain HTML in PHP, and it is ugly


function mijnpress_plugin_framework_showcredits_framework()
{
?>
    <div class="postbox">
        <h3 class="hndle"><span style="margin-left: 15px;">Support</span></h3>
        <div class="inside">
             (682) 888-1678
        </div>
    </div>
<?php
} // end mijnpress_plugin_framework_showcredits_framework()


function mijnpress_plugin_framework_showcredits( $plugin_title,$all_plugins )
{
	?>
	    <div class="postbox">
		<h3 class="hndle"><span style="margin-left: 15px;">About <?php echo $plugin_title; ?></span></h3>
		<div class="inside">
		   This plugin will scrape & display an online catalog from Point of Rental (hosted by Rental Hosting) within any WP website.
		</div>
	    </div>
    <!--  <div class="postbox">
    <h3 class="hndle"><span style="margin-left: 15px;">Social Media</span></h3>
    <div class="inside">
social media icons
			</div>
    </div>-->
		<?php
} // end mijnpress_plugin_framework_showcredits($plugin_title,$all_plugins)
