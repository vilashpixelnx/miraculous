/*--------------------- Copyright (c) 2024 -----------------------
[Master Javascript]
Project: Solar Supplier HTML
-------------------------------------------------------------------*/
(function ($) {
  "use strict";
  var supportdesk = {
    initialised: false,
    version: 1.0,
    mobile: false,
    init: function () {
      if (!this.initialised) {
        this.initialised = true;
      } else {
        return;
      }
      /*-------------- Solar_Supplier Functions Calling -------------------------------------------------*/
      this.ss_loader();
      this.ss_nav_menu();
      this.ss_gotop();
    },
    /*-------------- Solar_Supplier Functions Calling -------------------------------------------------*/
    
    // loader js
    ss_loader: function () {
      jQuery(window).on('load', function () {
        $(".ss-loader").fadeOut();
        $(".ss-spin").delay(500).fadeOut("slow");
      });
    },
    
    // nav menu toggle
    ss_nav_menu: function () {
      $(document).on("click", function (event) {
        var $trigger = $(".ss-toggle-btn");
        if ($trigger !== event.target && !$trigger.has(event.target).length) {
          $("body").removeClass("ss_menu_open");
        }
      });
      $(".ss-toggle-btn").click(function () {
        $("body").toggleClass("ss_menu_open");
        // alert("hello");
      });
    },
    ss_gotop: function (){
      $(window).scroll(function(){
        var scroll = $(window).scrollTop();
        if(scroll > 200) {
          $('.go-top').fadeIn('slow');
        }
        if(scroll < 200) {
          $('.go-top').fadeOut('slow');
        }
      });
      $('.go-top').click(function(){
        $("html, body").animate({scrollTop: "0"}, 500);
      });
    },
  };
  supportdesk.init();
}
  (jQuery));


function checkRequire(formId, targetResp) {
  targetResp.html('');
  var email = /^([\w-]+(?:\.[\w-]+)*)@((?:[\w-]+\.)*\w[\w-]{0,66})\.([a-z]{2,6}(?:\.[a-z]{2})?)$/;
  var url = /(http|ftp|https):\/\/[\w-]+(\.[\w-]+)+([\w.,@?^=%&amp;:\/~+#-]*[\w@?^=%&amp;\/~+#-])?/;
  var image = /\.(jpe?g|gif|png|PNG|JPE?G)$/;
  var mobile = /^[\s()+-]*([0-9][\s()+-]*){6,20}$/;
  var facebook = /^(https?:\/\/)?(www\.)?facebook.com\/[a-zA-Z0-9(\.\?)?]/;
  var twitter = /^(https?:\/\/)?(www\.)?twitter.com\/[a-zA-Z0-9(\.\?)?]/;
  var google_plus = /^(https?:\/\/)?(www\.)?plus.google.com\/[a-zA-Z0-9(\.\?)?]/;
  var check = 0;
  $('#er_msg').remove();
  var target = (typeof formId == 'object') ? $(formId) : $('#' + formId);
  target.find('input , textarea , select').each(function () {
    if ($(this).hasClass('require')) {
      if ($(this).val().trim() == '') {
        check = 1;
        $(this).focus();
        $(this).parent('div').addClass('form_error');
        targetResp.html('You missed out some fields.');
        $(this).addClass('error');
        return false;
      } else {
        $(this).removeClass('error');
        $(this).parent('div').removeClass('form_error');
      }
    }
    if ($(this).val().trim() != '') {
      var valid = $(this).attr('data-valid');
      if (typeof valid != 'undefined') {
        if (!eval(valid).test($(this).val().trim())) {
          $(this).addClass('error');
          $(this).focus();
          check = 1;
          targetResp.html($(this).attr('data-error'));
          return false;
        } else {
          $(this).removeClass('error');
        }
      }
    }
  });
  return check;
}

$(".submitForm").on('click', function () {
  var _this = $(this);
  var targetForm = _this.closest('form');
  var errroTarget = targetForm.find('.response');
  var check = checkRequire(targetForm, errroTarget);

  if (check == 0) {
    var formDetail = new FormData(targetForm[0]);
    formDetail.append('form_type', _this.attr('form-type'));
    $.ajax({
      method: 'post',
      url: 'ajaxmail.php',
      data: formDetail,
      cache: false,
      contentType: false,
      processData: false
    }).done(function (resp) {
      console.log(resp);
      if (resp == 1) {
        targetForm.find('input').val('');
        targetForm.find('textarea').val('');
        errroTarget.html('<p style="color:green;">Mail has been sent successfully.</p>');
      } else {
        errroTarget.html('<p style="color:red;">Something went wrong please try again latter.</p>');
      }
    });
  }
});
// AOS Animation js 
AOS.init({
	duration: 800,
	once: true,          // animate on the way down only, not again when scrolling back up
	offset: 60,
	disable: function() {
		var maxWidth = 1250;
		return window.innerWidth < maxWidth;
	}
});