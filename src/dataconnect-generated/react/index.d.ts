import { CreateUserData, UpdateUserData, UpdateUserVariables, DeleteUserData, GetCurrentUserData, ListAllUsersData, CreateGalleryData, CreateGalleryVariables, UpdateGalleryData, UpdateGalleryVariables, DeleteGalleryData, DeleteGalleryVariables, GetGalleryData, GetGalleryVariables, ListGalleriesData, CreatePhotoData, CreatePhotoVariables, UpdatePhotoData, UpdatePhotoVariables, DeletePhotoData, DeletePhotoVariables, GetPhotoData, GetPhotoVariables, ListPhotosByGalleryData, ListPhotosByGalleryVariables, CreateCommentData, CreateCommentVariables, DeleteCommentData, DeleteCommentVariables, ListCommentsData, ListCommentsVariables, CreateBookingData, CreateBookingVariables, UpdateBookingStatusData, UpdateBookingStatusVariables, DeleteBookingData, DeleteBookingVariables, GetBookingData, GetBookingVariables, ListMyBookingsData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, void>): UseDataConnectMutationResult<CreateUserData, undefined>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, void>): UseDataConnectMutationResult<CreateUserData, undefined>;

export function useUpdateUser(options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables | void>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;
export function useUpdateUser(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables | void>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;

export function useDeleteUser(options?: useDataConnectMutationOptions<DeleteUserData, FirebaseError, void>): UseDataConnectMutationResult<DeleteUserData, undefined>;
export function useDeleteUser(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteUserData, FirebaseError, void>): UseDataConnectMutationResult<DeleteUserData, undefined>;

export function useGetCurrentUser(options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;
export function useGetCurrentUser(dc: DataConnect, options?: useDataConnectQueryOptions<GetCurrentUserData>): UseDataConnectQueryResult<GetCurrentUserData, undefined>;

export function useListAllUsers(options?: useDataConnectQueryOptions<ListAllUsersData>): UseDataConnectQueryResult<ListAllUsersData, undefined>;
export function useListAllUsers(dc: DataConnect, options?: useDataConnectQueryOptions<ListAllUsersData>): UseDataConnectQueryResult<ListAllUsersData, undefined>;

export function useCreateGallery(options?: useDataConnectMutationOptions<CreateGalleryData, FirebaseError, CreateGalleryVariables>): UseDataConnectMutationResult<CreateGalleryData, CreateGalleryVariables>;
export function useCreateGallery(dc: DataConnect, options?: useDataConnectMutationOptions<CreateGalleryData, FirebaseError, CreateGalleryVariables>): UseDataConnectMutationResult<CreateGalleryData, CreateGalleryVariables>;

export function useUpdateGallery(options?: useDataConnectMutationOptions<UpdateGalleryData, FirebaseError, UpdateGalleryVariables>): UseDataConnectMutationResult<UpdateGalleryData, UpdateGalleryVariables>;
export function useUpdateGallery(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateGalleryData, FirebaseError, UpdateGalleryVariables>): UseDataConnectMutationResult<UpdateGalleryData, UpdateGalleryVariables>;

export function useDeleteGallery(options?: useDataConnectMutationOptions<DeleteGalleryData, FirebaseError, DeleteGalleryVariables>): UseDataConnectMutationResult<DeleteGalleryData, DeleteGalleryVariables>;
export function useDeleteGallery(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteGalleryData, FirebaseError, DeleteGalleryVariables>): UseDataConnectMutationResult<DeleteGalleryData, DeleteGalleryVariables>;

export function useGetGallery(vars: GetGalleryVariables, options?: useDataConnectQueryOptions<GetGalleryData>): UseDataConnectQueryResult<GetGalleryData, GetGalleryVariables>;
export function useGetGallery(dc: DataConnect, vars: GetGalleryVariables, options?: useDataConnectQueryOptions<GetGalleryData>): UseDataConnectQueryResult<GetGalleryData, GetGalleryVariables>;

export function useListGalleries(options?: useDataConnectQueryOptions<ListGalleriesData>): UseDataConnectQueryResult<ListGalleriesData, undefined>;
export function useListGalleries(dc: DataConnect, options?: useDataConnectQueryOptions<ListGalleriesData>): UseDataConnectQueryResult<ListGalleriesData, undefined>;

export function useCreatePhoto(options?: useDataConnectMutationOptions<CreatePhotoData, FirebaseError, CreatePhotoVariables>): UseDataConnectMutationResult<CreatePhotoData, CreatePhotoVariables>;
export function useCreatePhoto(dc: DataConnect, options?: useDataConnectMutationOptions<CreatePhotoData, FirebaseError, CreatePhotoVariables>): UseDataConnectMutationResult<CreatePhotoData, CreatePhotoVariables>;

export function useUpdatePhoto(options?: useDataConnectMutationOptions<UpdatePhotoData, FirebaseError, UpdatePhotoVariables>): UseDataConnectMutationResult<UpdatePhotoData, UpdatePhotoVariables>;
export function useUpdatePhoto(dc: DataConnect, options?: useDataConnectMutationOptions<UpdatePhotoData, FirebaseError, UpdatePhotoVariables>): UseDataConnectMutationResult<UpdatePhotoData, UpdatePhotoVariables>;

export function useDeletePhoto(options?: useDataConnectMutationOptions<DeletePhotoData, FirebaseError, DeletePhotoVariables>): UseDataConnectMutationResult<DeletePhotoData, DeletePhotoVariables>;
export function useDeletePhoto(dc: DataConnect, options?: useDataConnectMutationOptions<DeletePhotoData, FirebaseError, DeletePhotoVariables>): UseDataConnectMutationResult<DeletePhotoData, DeletePhotoVariables>;

export function useGetPhoto(vars: GetPhotoVariables, options?: useDataConnectQueryOptions<GetPhotoData>): UseDataConnectQueryResult<GetPhotoData, GetPhotoVariables>;
export function useGetPhoto(dc: DataConnect, vars: GetPhotoVariables, options?: useDataConnectQueryOptions<GetPhotoData>): UseDataConnectQueryResult<GetPhotoData, GetPhotoVariables>;

export function useListPhotosByGallery(vars: ListPhotosByGalleryVariables, options?: useDataConnectQueryOptions<ListPhotosByGalleryData>): UseDataConnectQueryResult<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;
export function useListPhotosByGallery(dc: DataConnect, vars: ListPhotosByGalleryVariables, options?: useDataConnectQueryOptions<ListPhotosByGalleryData>): UseDataConnectQueryResult<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;

export function useCreateComment(options?: useDataConnectMutationOptions<CreateCommentData, FirebaseError, CreateCommentVariables>): UseDataConnectMutationResult<CreateCommentData, CreateCommentVariables>;
export function useCreateComment(dc: DataConnect, options?: useDataConnectMutationOptions<CreateCommentData, FirebaseError, CreateCommentVariables>): UseDataConnectMutationResult<CreateCommentData, CreateCommentVariables>;

export function useDeleteComment(options?: useDataConnectMutationOptions<DeleteCommentData, FirebaseError, DeleteCommentVariables>): UseDataConnectMutationResult<DeleteCommentData, DeleteCommentVariables>;
export function useDeleteComment(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteCommentData, FirebaseError, DeleteCommentVariables>): UseDataConnectMutationResult<DeleteCommentData, DeleteCommentVariables>;

export function useListComments(vars: ListCommentsVariables, options?: useDataConnectQueryOptions<ListCommentsData>): UseDataConnectQueryResult<ListCommentsData, ListCommentsVariables>;
export function useListComments(dc: DataConnect, vars: ListCommentsVariables, options?: useDataConnectQueryOptions<ListCommentsData>): UseDataConnectQueryResult<ListCommentsData, ListCommentsVariables>;

export function useCreateBooking(options?: useDataConnectMutationOptions<CreateBookingData, FirebaseError, CreateBookingVariables>): UseDataConnectMutationResult<CreateBookingData, CreateBookingVariables>;
export function useCreateBooking(dc: DataConnect, options?: useDataConnectMutationOptions<CreateBookingData, FirebaseError, CreateBookingVariables>): UseDataConnectMutationResult<CreateBookingData, CreateBookingVariables>;

export function useUpdateBookingStatus(options?: useDataConnectMutationOptions<UpdateBookingStatusData, FirebaseError, UpdateBookingStatusVariables>): UseDataConnectMutationResult<UpdateBookingStatusData, UpdateBookingStatusVariables>;
export function useUpdateBookingStatus(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateBookingStatusData, FirebaseError, UpdateBookingStatusVariables>): UseDataConnectMutationResult<UpdateBookingStatusData, UpdateBookingStatusVariables>;

export function useDeleteBooking(options?: useDataConnectMutationOptions<DeleteBookingData, FirebaseError, DeleteBookingVariables>): UseDataConnectMutationResult<DeleteBookingData, DeleteBookingVariables>;
export function useDeleteBooking(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteBookingData, FirebaseError, DeleteBookingVariables>): UseDataConnectMutationResult<DeleteBookingData, DeleteBookingVariables>;

export function useGetBooking(vars: GetBookingVariables, options?: useDataConnectQueryOptions<GetBookingData>): UseDataConnectQueryResult<GetBookingData, GetBookingVariables>;
export function useGetBooking(dc: DataConnect, vars: GetBookingVariables, options?: useDataConnectQueryOptions<GetBookingData>): UseDataConnectQueryResult<GetBookingData, GetBookingVariables>;

export function useListMyBookings(options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;
export function useListMyBookings(dc: DataConnect, options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;
