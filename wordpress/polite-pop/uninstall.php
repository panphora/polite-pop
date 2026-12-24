<?php
defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $polite_pop_blog_id ) {
		switch_to_blog( (int) $polite_pop_blog_id );
		delete_option( 'polite_pop_config' );
		delete_option( 'polite_pop_placement' );
		restore_current_blog();
	}
} else {
	delete_option( 'polite_pop_config' );
	delete_option( 'polite_pop_placement' );
}
