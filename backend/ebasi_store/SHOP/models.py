from django.db import models
from django.urls import reverse
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator, FileExtensionValidator

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(
        upload_to='categories/',
        blank=True,
        null=True,
        validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'webp', 'avif'])]
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        from django.conf import settings
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000').rstrip('/')
        return f"{frontend_url}/shop?category={self.slug}"

class Product(models.Model):
    STOCK_STATUS = (
        ('in_stock', 'In Stock'),
        ('out_of_stock', 'Out of Stock'),
        ('limited_stock', 'Limited Stock'),
    )

    BADGE_CHOICES = (
        ('trending', 'Trending'),
        ('new_arrival', 'New Arrival'),
        ('best_seller', 'Best Seller'),
        ('hot', 'Hot'),
        ('limited_edition', 'Limited Edition'),
        ('featured', 'Featured'),
    )

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    description = models.TextField()
    short_description = models.TextField(max_length=500, blank=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    sku = models.CharField(max_length=100, unique=True)
    stock_quantity = models.PositiveIntegerField(default=0)
    stock_status = models.CharField(max_length=20, choices=STOCK_STATUS, default='in_stock')
    weight = models.DecimalField(max_digits=6, decimal_places=2, blank=True, null=True)
    dimensions = models.CharField(max_length=100, blank=True)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    badge = models.CharField(
        max_length=50,
        choices=BADGE_CHOICES,
        blank=True,
        null=True,
        default=None,
        help_text="Select a promotional badge to display on the website."
    )
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active', '-created_at']),
        ]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        from django.conf import settings
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000').rstrip('/')
        return f"{frontend_url}/product/{self.slug}"

    @property
    def is_on_sale(self):
        return self.compare_price and self.compare_price > self.price

    @property
    def discount_percentage(self):
        if self.is_on_sale:
            return round(((self.compare_price - self.price) / self.compare_price) * 100)
        return 0

class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(
        upload_to='products/',
        validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'webp', 'avif'])]
    )
    alt_text = models.CharField(max_length=200, blank=True)
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.product.name} - Image {self.order}"


class ProductVideo(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='videos')
    video = models.FileField(
        upload_to='products/videos/',
        validators=[FileExtensionValidator(allowed_extensions=['mp4', 'webm', 'ogg', 'mov'])]
    )
    thumbnail = models.ImageField(upload_to='products/videos/thumbnails/', blank=True, null=True)
    title = models.CharField(max_length=200, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.product.name} - Video {self.order}"


class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user_name = models.CharField(max_length=100, blank=True, default='')
    rating = models.PositiveIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5),
        ]
    )
    comment = models.TextField()
    is_approved = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        name = self.user_name or 'Anonymous'
        return f"{name} - {self.product.name} ({self.rating}★)"


class AnalyticsEvent(models.Model):
    EVENT_CHOICES = (
        ('page_view', 'Page View'),
        ('product_view', 'Product View'),
        ('search', 'Search Query'),
        ('wishlist_add', 'Wishlist Addition'),
        ('whatsapp_click', 'WhatsApp Conversion Click'),
        ('contact_submit', 'Contact Inquiry Submitted'),
    )

    event_type = models.CharField(max_length=50, choices=EVENT_CHOICES, db_index=True)
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='analytics_events',
        help_text="Associated product if this is a product-level event."
    )
    product_name = models.CharField(
        max_length=255,
        blank=True,
        default='',
        help_text="Snapshot of the product name at the time of the event."
    )
    path = models.CharField(
        max_length=500,
        blank=True,
        default='',
        help_text="URL path or full page where the event originated."
    )
    search_query = models.CharField(
        max_length=255,
        blank=True,
        default='',
        help_text="Search term submitted by the customer."
    )
    source = models.CharField(
        max_length=100,
        blank=True,
        default='',
        help_text="Specific CTA source or UI component (e.g. navbar, product_detail, sticky_bar, wishlist)."
    )
    session_id = models.CharField(
        max_length=100,
        blank=True,
        default='',
        db_index=True,
        help_text="Anonymous visitor session identifier (privacy-safe, no personal data)."
    )
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional non-PII contextual details (e.g., selected size, quantity, filter categories)."
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = 'Analytics Event'
        verbose_name_plural = 'Analytics Events'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['event_type', '-created_at']),
            models.Index(fields=['product', '-created_at']),
            models.Index(fields=['session_id', '-created_at']),
            models.Index(fields=['product', 'event_type', '-created_at']),
        ]

    def __str__(self):
        target = f" - {self.product_name or (self.product.name if self.product else '')}" if self.product_name or self.product else ""
        if self.search_query:
            target = f" - \"{self.search_query}\""
        return f"[{self.get_event_type_display()}] {self.path or self.source}{target} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"


# Signals for cache invalidation
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.core.cache import cache

PRODUCT_PRICE_CACHE_KEY = 'global_product_price_range'
CATEGORY_CACHE_VERSION_KEY = 'shop_category_cache_version'


def get_category_cache_version():
    version = cache.get(CATEGORY_CACHE_VERSION_KEY)
    if version is None:
        version = 1
        cache.set(CATEGORY_CACHE_VERSION_KEY, version, timeout=None)
    return version


@receiver([post_save, post_delete], sender=Product)
def invalidate_product_price_cache(sender, **kwargs):
    if kwargs.get('raw', False):
        return
    cache.delete(PRODUCT_PRICE_CACHE_KEY)


@receiver([post_save, post_delete], sender=Category)
def invalidate_category_cache(sender, **kwargs):
    if kwargs.get('raw', False):
        return
    try:
        cache.incr(CATEGORY_CACHE_VERSION_KEY)
    except ValueError:
        cache.set(CATEGORY_CACHE_VERSION_KEY, 2, timeout=None)
