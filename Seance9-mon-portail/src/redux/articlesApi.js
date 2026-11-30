import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const articlesApi = createApi({
  reducerPath: 'articlesApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5000/api' }),
  tagTypes: ['Articles'], // 1. Etiquette de cache associee a la collection
  endpoints: (builder) => ({
    getArticles: builder.query({
      query: () => '/articles',
      providesTags: ['Articles'], // 2. Met en cache la reponse sous le tag 'Articles'
    }),
    addArticle: builder.mutation({
      query: (body) => ({ url: '/articles', method: 'POST', body }),
      invalidatesTags: ['Articles'], // 3. Relance automatiquement GET /articles apres POST
    }),
  }),
});

// Hooks generes automatiquement par RTK Query
export const { useGetArticlesQuery, useAddArticleMutation } = articlesApi;

// Dans un composant : const { data: articles = [], isLoading } = useGetArticlesQuery();
