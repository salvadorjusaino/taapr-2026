jQuery(document).ready(function($) {
	//submit search form
	$('form.prsearch').on('submit', function(e) {
		e.preventDefault();
		e.stopImmediatePropagation();
		var $form = $(this).closest('form');
		$.post($form.attr('action'), $form.serialize(), function(data) {
      if (data.error == true) {
				//show error message to user
        alert(data.content);
      } else if (data.error == false) {
				//leave the search form and navigation - replace only the main content
        $('.catalog-wrap').replaceWith(data.content);
      } else {
        alert('Uh-oh. Something went wrong.')
      }
		}, 'json');
		return false;
  });
});

//submit pagination for search
jQuery(document).on('submit','form#nextpage',function(e){
	e.preventDefault();
	var $form = jQuery(this).closest('form');
	jQuery.post($form.attr('action'), $form.serialize(), function(data) {
		if (data.error == true) {
			//show error message to user
			alert(data.content);
		} else if (data.error == false) {
			//leave the search form and navigation - replace only the main content
			jQuery('.catalog-wrap').replaceWith(data.content);
		} else {
			alert('Uh-oh. Something went wrong.')
		}
	}, 'json');
	return false;
});

//add to cart
jQuery(document).on('submit','form#form1',function(e){
	e.preventDefault();
	var $form = jQuery(this).closest('form');
	jQuery.post($form.attr('action'), $form.serialize(), function(data) {
		if (data.error == true) {
			//show error message to user
			alert(data.content);
		} else if (data.error == false) {
			//alert(JSON.stringify(data.content));
			if (data.cartURL) {
				window.location.replace('/' + data.cartURL);
			}
		} else {
			alert('Uh-oh. Something went wrong.')
		}
	}, 'json');
	return false;
});

//update cart quantity
jQuery(document).on('submit','form#revieworder',function(e){
	e.preventDefault();
	var $form = jQuery(this).closest('form');
	jQuery.post($form.attr('action'), $form.serialize(), function(data) {
		if (data.error == true) {
			//show error message to user
			alert(data.content);
		} else if (data.error == false) {
			//alert(JSON.stringify(data.content));
			if (data.cartURL) {
				window.location.replace('/' + data.cartURL);
			}
		} else {
			alert('Uh-oh. Something went wrong.')
		}
	}, 'json');
	return false;
});

//customer form checkout
jQuery(document).on('submit','form[name="customerform"]',function(e){
	e.preventDefault();
	var $form = jQuery(this).closest('form');
	jQuery.post($form.attr('action'), $form.serialize(), function(data) {
		if (data.error == true) {
			//show error message to user
			alert(data.content);
		} else if (data.error == false) {
			//alert(JSON.stringify(data.content));
			jQuery('.catalog-wrap').replaceWith(data.content);
		} else {
			alert('Uh-oh. Something went wrong.')
		}
	}, 'json');
	return false;
});

//https://www.tothenew.com/blog/jquery-event-binding-on-dynamically-created-content/
//Make sure the to bind the dynamically created contnet since its not loaded on page load.
