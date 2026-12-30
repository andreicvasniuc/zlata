Rails.application.routes.draw do
  # The priority is based upon order of creation: first created -> highest priority.
  # See how all your routes lay out with "rake routes".

  # www.<SITE_URL host> answers with a 301 to the main host, keeping the path and the query.
  get "/(*path)", to: redirect { |_params, request| "#{SiteUrl.configured}#{request.fullpath}" },
                  constraints: ->(request) { SiteUrl.www_host?(request.host) }, format: false

  # You can have the root of your site routed with "root"
  root 'home#index'
  get 'admin', to: 'home#admin'
  get 'sitemap.xml', to: 'sitemaps#show', defaults: { format: 'xml' }

  scope '(:locale)', locale: /en|ua|ru|ro/ do

    scope '/api' do
      resources :collections, only: [:show] do
        get :dresses, on: :collection
        get :accessories, on: :collection
      end

      resources :products, only: [] do
        get :top_list, on: :collection
      end

      get 'product_info/show', to: 'product_info#show'
      get 'saved_page/show', to: 'saved_page#show'
      get 'steps_section/show', to: 'steps_section#show'
      get 'instagram_section/show', to: 'instagram_section#show'

      resources :sizes, only: [] do
        get :list, on: :collection
      end

      resources :colors, only: [] do
        get :list, on: :collection
      end

      resources :social_networkings, only: [] do
        get :list, on: :collection
      end

      resources :contact_groups, only: [] do
        get :list, on: :collection
      end

      resources :contacts, only: [] do
        post :send_form, on: :collection
      end

      resources :sliders, only: [] do
        get :home, on: :collection
      end
    end

    namespace :admin do
      resources :collections, except: [:index, :new, :edit] do
        post :search, on: :collection
        get :list, on: :collection
        post :upload_image, on: :member
          
        resources :products, except: [:index, :new, :edit] do
          # post :search, on: :collection 

          resources :images, only: [:destroy] do
            post :upload, on: :collection
            patch :make_cover, on: :member
          end
        end
      end

      resources :sizes, only: [:create, :update, :destroy] do
        get :list, on: :collection
      end

      resources :colors, only: [:create, :update, :destroy] do
        get :list, on: :collection
      end

      resources :social_networkings, except: [:index, :new, :edit] do
        post :search, on: :collection
        post :upload_image, on: :member
      end

      resources :contact_groups, except: [:index, :new, :edit] do
        post :search, on: :collection
        get :list, on: :collection
          
        resources :contacts, except: [:index, :new, :edit] do
        end
      end

      resources :sliders, except: [:index, :new, :edit] do
        post :search, on: :collection
        get :list, on: :collection
          
        resources :slides, except: [:index, :new, :edit] do
          post :upload_image, on: :member
        end
      end

      resource :product_info, only: [:show, :update], controller: 'product_info'
      resource :saved_page, only: [:show, :update], controller: 'saved_page'
      resource :steps_section, only: [:show, :update], controller: 'steps_section'
      resource :instagram_section, only: [:show, :update], controller: 'instagram_section'

      resources :data, only: [] do
        post :export, on: :collection
        post :import, on: :collection
      end

      get '*path', to: '/home#admin'
    end

  end

  post 'user_token' => 'user_token#create'

  get '*path', to: 'home#index'

  # Example of regular route:
  #   get 'products/:id' => 'catalog#view'

  # Example of named route that can be invoked with purchase_url(id: product.id)
  #   get 'products/:id/purchase' => 'catalog#purchase', as: :purchase

  # Example resource route (maps HTTP verbs to controller actions automatically):
  #   resources :products

  # Example resource route with options:
  #   resources :products do
  #     member do
  #       get 'short'
  #       post 'toggle'
  #     end
  #
  #     collection do
  #       get 'sold'
  #     end
  #   end

  # Example resource route with sub-resources:
  #   resources :products do
  #     resources :comments, :sales
  #     resource :seller
  #   end

  # Example resource route with more complex sub-resources:
  #   resources :products do
  #     resources :comments
  #     resources :sales do
  #       get 'recent', on: :collection
  #     end
  #   end

  # Example resource route with concerns:
  #   concern :toggleable do
  #     post 'toggle'
  #   end
  #   resources :posts, concerns: :toggleable
  #   resources :photos, concerns: :toggleable

  # Example resource route within a namespace:
  #   namespace :admin do
  #     # Directs /admin/products/* to Admin::ProductsController
  #     # (app/controllers/admin/products_controller.rb)
  #     resources :products
  #   end
end
