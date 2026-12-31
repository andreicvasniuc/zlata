# The slug is the URL of a collection or product, which search engines and shared links know, so it stays when the record
# is renamed. Not `permanent: true`, which builds it only on create: the import creates a record before naming it.
# Include after `slug`, so this takes the place of the rule of Mongoid::Slug.
module KeepsSlug
  def slug_should_be_rebuilt?
    _slugs.blank? || _slugs_changed?
  end
end
