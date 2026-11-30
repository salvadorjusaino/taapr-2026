// Polyfill for creating CustomEvents on IE9/10/11

// code pulled from:
// https://github.com/d4tocchini/customevent-polyfill
// https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent#Polyfill

try {
    var ce = new window.CustomEvent('test');
    ce.preventDefault();
    if (ce.defaultPrevented !== true) {
        throw new Error('Could not prevent default');
    }
} catch (e) {
    var CustomEvent = function(event, params) {
        var evt, origPrevent;
        params = params || {
            bubbles: false,
            cancelable: false,
            detail: undefined
        };

        evt = document.createEvent("CustomEvent");
        evt.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
        origPrevent = evt.preventDefault;
        evt.preventDefault = function() {
            origPrevent.call(this);
            try {
                Object.defineProperty(this, 'defaultPrevented', {
                    get: function() {
                        return true;
                    }
                });
            } catch (e) {
                this.defaultPrevented = true;
            }
        };
        return evt;
    };

    CustomEvent.prototype = window.Event.prototype;
    window.CustomEvent = CustomEvent;
};


(function($) {

    $(document).ready(function() {

        var _colWidth = function() {

            var w = $(elm_button_vars.wrapper).width(),
                maxwidth = $(window).width(),
                columnNum = 1,
                columnWidth = 0,
                margin = 20;

            if ($('body').hasClass("archive")) {

                if (maxwidth > 1440) {
                    columnNum = 6;
                }

                if (maxwidth > 1200 && maxwidth < 1440) {
                    columnNum = 5;
                }

            		if (maxwidth > 991 && maxwidth < 1200) {
                    columnNum = 4;
                }

                if (maxwidth > 767 && maxwidth < 991) {
                    columnNum = 2;
                }

                if (maxwidth < 768) {
                    columnNum = 1;
                }

            }

            columnWidth = Math.floor(w / columnNum);
            columnWidth = columnWidth - margin;

            $(elm_button_vars.wrapper).find('article').each(function() {

                var $item = $(this);
                var multiplier_w = $item.attr('class').match(/item-w(\d)/);
                var width = multiplier_w ? columnWidth * multiplier_w[1] - 4 : columnWidth - 4;

                $item.css({
                  width: width
                });

            });

            return columnWidth;

        };

        $(window).smartresize(_colWidth);

        function loadMore () {
            var $that = $('.elm-button'),
                catid = $that.attr('data-catid'),
                url = $that.attr('data-href'),
                nextPage = parseInt($that.attr('data-page'), 10) + 1,
                maxPages = parseInt($that.attr('data-max-pages'), 10);

                if (nextPage < 2 || !url) { return false };

            if (url.indexOf('?') > 0) {
                url += '&';
            } else {
                url += '?';
            }

            url += 'paged=' + nextPage;

            $.ajax({
                type: 'POST',
                url: url,
                delay: 3,
                dataType: 'text',
                beforeSend: function(){
                    $(elm_button_vars.wrapper).addClass('article-more-loading');
                    $that.addClass('is-loading');
                }
            }).done(function(data) {

                $that.removeClass('is-loading');

                if ($(elm_button_vars.wrapper).length) {
                	
                    $(elm_button_vars.wrapper).append($($.parseHTML(data)).find(elm_button_vars.wrapper).addBack(elm_button_vars.wrapper).html());

                    var myLazyLoad = new LazyLoad();

                    setTimeout(function() {

                        $(elm_button_vars.wrapper).isotope({
                            resizable: true,
                            itemSelector: '.item-container',
                            masonry: {
                              columnWidth: _colWidth()
                            },
                            layoutMode: 'packery',
                        }).isotope( 'reloadItems' ).isotope();

                        $(elm_button_vars.wrapper).removeClass('article-more-loading');

                    }, 0);

                    document.dispatchEvent(new window.CustomEvent('elm-load'));

                } else {
                    console.log('Please update Easy Load More settings with post list wrapper selector.');
                }

                if (nextPage == maxPages) {
                    //$('.elm-wrapper').remove();

                    $('.elm-wrapper')
                        .find('button')
                        .addClass('disabled')
                        .removeAttr('data-href')
                        .removeAttr('data-page')
                        .removeAttr('data-max-pages')
                        .prop('disabled', true)
                        .text('No more stories');

                    document.dispatchEvent(new window.CustomEvent('elm-lastPage'));
                } else {
                    $that.attr('data-page', nextPage);
                }

            }).fail(function() {
                document.dispatchEvent(new window.CustomEvent('elm-fail'));
                console.log('Ajax failed. Navigating to ' + url + '.');
                document.location.href = url;
            });

        };

        $('.elm-button').unbind("click").bind("click", function(e) {

            e.preventDefault();
            loadMore();
        
        });

        $(window).scroll(function() {

            var $this = $(this);

            if ( $('.elm-button').length ) {
            
                if( !$(elm_button_vars.wrapper).hasClass("article-more-loading") && parseInt($('.elm-button').attr('data-page')) == 1 ) {

                    if ($(elm_button_vars.wrapper).height() <= $(window).scrollTop() + $this.height()) {
                        loadMore();
                    }

                }

            }

        });

    });

}(jQuery));