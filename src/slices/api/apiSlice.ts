import {
  BaseQueryApi,
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,

  credentials: "include",
  //   prepareHeaders: (headers, { getState }) => {
  //     const state = getState() as RootState;
  //     const token = state.user.token;
  //     if (token) headers.set("authorization", `Bearer ${token}`);

  //     return headers;
  //   },
});

export const handleApiResponse = (res: any) => {
  if (res.error) {
    // toast.error(res.error.data.message, { duration: 4500 });
  }
  if (res.data) {
    // toast.success(res.data.message, { duration: 4500 });
  }
};

const baseQueryWithReAuth = async (
  args: any,
  api: BaseQueryApi,
  extraOptions: object
) => {
  let result = await baseQuery(args, api, extraOptions);

  // Endpoints que no requieren autenticación.
  const publicEndpoints = [
    "/team/matches/matchesLanding",
    "/team/squad",
    "/team/matches",
  ];

  const requestUrl = typeof args === "string" ? args : args.url;

  const isPublicEndpoint = publicEndpoints.includes(requestUrl);

  // No intentar refresh en endpoints públicos.
  if (result?.error?.status === 401 && !isPublicEndpoint) {
    const refreshResult = await baseQuery(
      { url: "/auth/refresh", method: "GET" },
      api,
      extraOptions
    );

    if (!refreshResult.error) {
      result = await baseQuery(args, api, extraOptions);
    } else {
      window.location.href = "/auth/logout";
    }
  }

  if (
    api.type === "mutation" &&
    !requestUrl.includes("login") &&
    !requestUrl.includes("logout") &&
    (args.extraOptions?.showNotificaction == undefined ||
      args.extraOptions?.showNotificaction != false)
  ) {
    handleApiResponse(result);
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReAuth,
  tagTypes: [
    "Players",
    "Companies",
    "Auth",
    "Session",
    "S3Files",
    "Users",
    "Matches",
  ],
  endpoints: builder => ({
    /////////////////////////////////////////------------------ GET ------------------/////////////////////////////////////////

    // getCandidates: builder.query<
    //   GetDashboardAssetManagementFiltersReturnPropsT,
    //   GetDashboardAssetManagementFiltersQueryPropsT | void
    // >({
    // getCandidates: builder.query({
    //   query: params => {
    //     if (!params) return "/companies/getAllCompanies";
    //     const { clientsScope, batchScope } = params;
    //     return `/assetManagement/dashboardFilters?clientsScope=${clientsScope}&batchScope=${batchScope}`;
    //   },
    //   providesTags: ["Candidates"],
    // }),
    getIsVerificationCodeValid: builder.query<
      any,
      { code: string; type: string }
    >({
      query: params => {
        const { code, type } = params;
        return `/auth/verify/isEmailVerificationCodeValid?code=${code}&type=${type}`;
      },
    }),
    getAllSessions: builder.query<any, void>({
      query: params => "/session/all",
      providesTags: ["Session"],
    }),
    getPlayersAdminPage: builder.query<any, void>({
      query: params => "/players/adminPage",
      providesTags: ["Players"],
    }),
    getUsersAdminPage: builder.query<any, void>({
      query: params => "/users/adminPage",
      providesTags: ["Users"],
    }),
    getCompaniesAdminPage: builder.query<any, void>({
      query: params => "/companies/adminPage",
      providesTags: ["Companies"],
    }),
    getAllMatches: builder.query<any, void>({
      query: params => "/team/matches",
      providesTags: ["Matches"],
      extraOptions: {
        requiresAuth: false,
      },
    }),
    getMatchesLanding: builder.query<any, void>({
      query: params => "/team/matches/matchesLanding",
      providesTags: ["Matches"],
      extraOptions: {
        requiresAuth: false,
      },
    }),
    getMatchData: builder.query<
      MatchData,
      {
        matchId: number;
        localTeamId: number;
        awayTeamId: number;
      }
    >({
      query: ({ matchId, localTeamId, awayTeamId }) =>
        `/team/matches/${matchId}?localTeamId=${localTeamId}&awayTeamId=${awayTeamId}`,
      extraOptions: {
        requiresAuth: false,
      },
    }),
    getFoldersAndFiles: builder.query<
      any,
      { module: string; parentId: string | null; deleted: boolean }
    >({
      query: params => {
        const { module, parentId, deleted } = params;
        return `/s3Files/foldersAndFiles?module=${module}&parentId=${parentId}&deleted=${deleted}`;
      },
      providesTags: ["S3Files"],
    }),
    getSquad: builder.query<
      {
        players: SquadPlayer[];
        technicalStaff: ClubTechnicalStaff[];
      },
      void
    >({
      query: () => "/team/squad",
      providesTags: ["Players"],
      extraOptions: {
        requiresAuth: false,
      },
    }),
    /////////////////////////////////////////----------------- POST -----------------/////////////////////////////////////////

    // postCandidate: builder.mutation<
    //   ResChartsData,
    //   PostDashboardAMChartsPropsT
    // >({
    postRegister: builder.mutation({
      query: body => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postLogin: builder.mutation({
      query: body => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postVerifyEmail: builder.mutation({
      query: body => ({
        url: "/auth/verify/email",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postResendVerificationEmail: builder.mutation({
      query: body => ({
        url: "/auth/verify/resendVerificationEmail",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postVerifyTwoFactorCode: builder.mutation({
      query: body => ({
        url: "/mfa/verify-login",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postResendTwoFactorCode: builder.mutation({
      query: body => ({
        url: "/mfa/resend-two-factor-code",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postForgotPassword: builder.mutation({
      query: body => ({
        url: "/auth/password/forgot",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postResetPassword: builder.mutation({
      query: body => ({
        url: "/auth/password/reset",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postLogout: builder.mutation<void, void>({
      query: body => ({
        url: "/auth/logout",
        method: "POST",
        body,
      }),
      //   transformResponse: (response: ResChartsData) => response
    }),
    postPlayer: builder.mutation({
      query: body => ({
        url: "/players/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Players"],
      //   transformResponse: (response: ResChartsData) => response
    }),
    postUser: builder.mutation({
      query: body => ({
        url: "/users/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Users"],
      //   transformResponse: (response: ResChartsData) => response
    }),
    postCompany: builder.mutation({
      query: body => ({
        url: "/companies/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Companies"],
      //   transformResponse: (response: ResChartsData) => response
    }),
    postFolder: builder.mutation({
      query: body => ({
        url: "/s3Files/createfolder",
        method: "POST",
        body,
      }),
      invalidatesTags: ["S3Files"],
      //   transformResponse: (response: ResChartsData) => response
    }),
    postGetPresignedUrl: builder.mutation<
      { url: string; key: string },
      {
        fileName: string;
        fileType: string;
        module: string;
        principalFolder: string;
        folderId: number | null;
      }
    >({
      query: ({ fileName, fileType, module, folderId, principalFolder }) => ({
        url: "/s3Files/upload-url", // la API que genera el presigned URL
        method: "POST",
        body: { fileName, fileType, module, folderId, principalFolder },
      }),
      invalidatesTags: ["S3Files"],
    }),
    postConfirmUpload: builder.mutation<any, PostConfirmUploadDto>({
      query: body => ({
        url: "/s3Files/confirm-upload",
        method: "POST",
        body,
      }),
      invalidatesTags: ["S3Files"],
    }),
    postGetDownloadUrl: builder.mutation<
      { url: string },
      { s3Key: string; fileName: string }
    >({
      query: body => ({
        url: "/s3Files/download-url",
        method: "POST",
        body,
      }),
    }),
    postDownloadFolder: builder.mutation<
      Blob,
      { folderId: string; folderName: string }
    >({
      query: body => ({
        url: "/s3Files/download-folder",
        method: "POST",
        body,
        responseHandler: async (response: { blob: () => any }) => {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;

          link.download = `${body.folderName}.zip`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
          return null;
        },
      }),
    }),

    /////////////////////////////////////////------------------ PUT ------------------/////////////////////////////////////////

    putPlayer: builder.mutation({
      query: body => ({
        url: `/players/${body.id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Players"],
    }),
    putUser: builder.mutation({
      query: body => ({
        url: `/users/${body.id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Users"],
    }),
    putCompany: builder.mutation({
      query: body => ({
        url: `/companies/${body.id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Companies"],
    }),
    putFolder: builder.mutation({
      query: body => ({
        url: `/s3Files/renamefolder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["S3Files"],
    }),

    /////////////////////////////////////////------------------ DELETE ------------------/////////////////////////////////////////

    deletePlayer: builder.mutation({
      query: body => ({
        url: `/players/${body.id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Players"],
    }),
    deleteUser: builder.mutation({
      query: body => ({
        url: `/users/${body.id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),
    deleteCompany: builder.mutation({
      query: body => ({
        url: `/companies/${body.id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Companies"],
    }),
    deleteFolder: builder.mutation({
      query: body => ({
        url: `/s3Files/deleteFolder`,
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["S3Files"],
    }),
  }),
});

export const {
  /////////////////////////////////////////------------------ GET ------------------/////////////////////////////////////////
  useGetIsVerificationCodeValidQuery,
  useGetAllSessionsQuery,
  useGetPlayersAdminPageQuery,
  useGetUsersAdminPageQuery,
  useGetCompaniesAdminPageQuery,
  useGetFoldersAndFilesQuery,
  useGetAllMatchesQuery,
  useGetMatchesLandingQuery,
  useGetMatchDataQuery,
  useGetSquadQuery,

  /////////////////////////////////////////------------------ POST ------------------/////////////////////////////////////////

  // Sesion
  usePostLoginMutation,
  usePostRegisterMutation,
  usePostVerifyEmailMutation,
  usePostResendVerificationEmailMutation,
  usePostVerifyTwoFactorCodeMutation,
  usePostResendTwoFactorCodeMutation,
  usePostForgotPasswordMutation,
  usePostResetPasswordMutation,
  usePostLogoutMutation,

  // Resto
  usePostPlayerMutation,
  usePostUserMutation,
  usePostCompanyMutation,
  usePostFolderMutation,
  usePostGetPresignedUrlMutation,
  usePostConfirmUploadMutation,
  usePostGetDownloadUrlMutation,
  usePostDownloadFolderMutation,

  /////////////////////////////////////////------------------ PUT ------------------/////////////////////////////////////////

  usePutPlayerMutation,
  usePutUserMutation,
  usePutCompanyMutation,
  usePutFolderMutation,

  /////////////////////////////////////////------------------ DELETE ------------------/////////////////////////////////////////

  useDeletePlayerMutation,
  useDeleteUserMutation,
  useDeleteCompanyMutation,
  useDeleteFolderMutation,
} = apiSlice;
