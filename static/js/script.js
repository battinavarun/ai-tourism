// static/js/script.js
/**
 * Travel Recommendation System - Main JavaScript
 * Handles AJAX form submissions and dynamic content updates
 */

$(document).ready(function() {
    // Show loading indicator
    const showLoader = () => {
        if (!$("#loader").length) {
            $("#recommendationsContainer").append('<div id="loader" class="text-center my-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div><p class="mt-2 text-muted">Finding perfect destinations for you...</p></div>');
        }
    };
    
    // Hide loading indicator
    const hideLoader = () => {
        $("#loader").remove();
    };
    
    // Format destination significance with proper styling
    const formatSignificance = (significance) => {
        if (significance && significance !== 'Unknown') {
            return `<div class="significance-block">
                <div class="significance-marker"></div>
                <p class="significance-text">${significance}</p>
            </div>`;
        }
        return '';
    };
    
    // Generate star rating HTML
    const generateRatingStars = (rating) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let starsHtml = '';
        
        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<i class="fas fa-star rating-star"></i>';
        }
        
        if (hasHalfStar) {
            starsHtml += '<i class="fas fa-star-half-alt rating-star"></i>';
        }
        
        return `<span class="rating-value">${rating}</span><span class="rating-stars">${starsHtml}</span>`;
    };
    
    // Handle form submission using AJAX
    $("#recommendationForm").submit(function(e) {
        e.preventDefault();
        showLoader();
        
        $.ajax({
            type: "POST",
            url: $(this).attr("action"),
            data: $(this).serialize(),
            dataType: "json",
            success: function(data) {
                // Clear existing recommendations
                $("#recommendationsContainer").empty();
                
                // If no recommendations found
                if (data.length === 0) {
                    $("#recommendationsContainer").html(`
                        <div class="col-12">
                            <div class="alert alert-warning">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                <span>No destinations match your criteria. Please try different filters.</span>
                            </div>
                        </div>
                    `);
                    return;
                }
                
                // Add new recommendations
                $.each(data, function(i, place) {
                    const establishmentInfo = place['Establishment Year'] !== 'Unknown' ? 
                        place['Establishment Year'] : 'Historical';
                    
                    const weeklyOff = place['Weekly Off'] && place['Weekly Off'] !== 'None' ? 
                        `<span class="weekly-off"><i class="fas fa-calendar-times"></i> Closed on ${place['Weekly Off']}</span>` : 
                        '<span class="weekly-open"><i class="fas fa-calendar-check"></i> Open all days</span>';
                    
                    const card = `
                        <div class="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="${i * 100}">
                            <div class="place-card h-100">
                                <div class="place-card-header">
                                    <h5 class="card-title mb-0">${place.Name}</h5>
                                </div>
                                <div class="place-card-body">
                                    <h6 class="card-subtitle mb-3">
                                        <i class="fas fa-map-marker-alt location-icon"></i> ${place.City}, ${place.State}
                                    </h6>
                                    
                                    <div class="place-info">
                                        <div class="place-info-item">
                                            <span class="place-info-icon"><i class="fas fa-tag"></i></span>
                                            <span>${place.Type}</span>
                                        </div>
                                        
                                        <div class="place-info-item">
                                            <span class="place-info-icon"><i class="fas fa-star"></i></span>
                                            <span class="rating">${generateRatingStars(place['Google review rating'])}</span>
                                        </div>
                                        
                                        <div class="place-info-item">
                                            <span class="place-info-icon"><i class="fas fa-clock"></i></span>
                                            <span>Best time: ${place['Best Time to visit']}</span>
                                        </div>
                                        
                                        <div class="place-info-item">
                                            <span class="place-info-icon"><i class="fas fa-hourglass-half"></i></span>
                                            <span>${place['time needed to visit in hrs']} hours needed</span>
                                        </div>
                                        
                                        <div class="place-info-item">
                                            <span class="place-info-icon"><i class="fas fa-ticket-alt"></i></span>
                                            <span>Entry: ₹${place['Entrance Fee in INR']}</span>
                                        </div>
                                    </div>
                                    
                                    ${formatSignificance(place.Significance)}
                                    
                                    <div class="mt-3">
                                        <a href="/destination/${place.index}" class="btn btn-view-details w-100">
                                            <i class="fas fa-info-circle me-2"></i> View Details
                                        </a>
                                    </div>
                                </div>
                                <div class="place-card-footer">
                                    <i class="fas fa-history me-2"></i>
                                    <small>Established: ${establishmentInfo}</small>
                                    ${weeklyOff}
                                </div>
                            </div>
                        </div>
                    `;
                    
                    $("#recommendationsContainer").append(card);
                });
                
                // Initialize any plugins or components after loading content
                initializeComponents();
            },
            error: function(xhr, status, error) {
                console.error("Error fetching recommendations:", error);
                $("#recommendationsContainer").html(`
                    <div class="col-12">
                        <div class="alert alert-danger">
                            <i class="fas fa-exclamation-circle me-2"></i>
                            <span>An error occurred while fetching recommendations. Please try again.</span>
                            <button type="button" class="btn-close float-end" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    </div>
                `);
            },
            complete: function() {
                hideLoader();
            }
        });
    });
    
    // Initialize components (you can add more functionality here)
    function initializeComponents() {
        // Add tooltips to any elements with data-bs-toggle="tooltip"
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
        
        // Add smooth hover effects
        $(".place-card").hover(
            function() {
                $(this).addClass("card-hover");
            },
            function() {
                $(this).removeClass("card-hover");
            }
        );
    }
    
    // Initialize components on page load
    initializeComponents();
    
    // Handle filter reset button if present
    $("#resetFilters").on("click", function() {
        $("#recommendationForm")[0].reset();
        $("#recommendationForm").submit();
    });
    
    // Add responsive behavior for filters on mobile
    $("#toggleFilters").on("click", function() {
        $(".filter-card-body").slideToggle(300);
        $(this).find("i").toggleClass("fa-chevron-down fa-chevron-up");
    });
});