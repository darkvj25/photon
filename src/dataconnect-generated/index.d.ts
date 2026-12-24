import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Booking_Key {
  id: UUIDString;
  __typename?: 'Booking_Key';
}

export interface Comment_Key {
  id: UUIDString;
  __typename?: 'Comment_Key';
}

export interface CreateBookingData {
  booking_insert: Booking_Key;
}

export interface CreateBookingVariables {
  photographerId: UUIDString;
  date: DateString;
}

export interface CreateCommentData {
  comment_insert: Comment_Key;
}

export interface CreateCommentVariables {
  photoId: UUIDString;
  text: string;
}

export interface CreateGalleryData {
  gallery_insert: Gallery_Key;
}

export interface CreateGalleryVariables {
  title: string;
  status: string;
}

export interface CreatePhotoData {
  photo_insert: Photo_Key;
}

export interface CreatePhotoVariables {
  galleryId: UUIDString;
  imageUrl: string;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface DeleteBookingData {
  booking_delete?: Booking_Key | null;
}

export interface DeleteBookingVariables {
  id: UUIDString;
}

export interface DeleteCommentData {
  comment_delete?: Comment_Key | null;
}

export interface DeleteCommentVariables {
  id: UUIDString;
}

export interface DeleteGalleryData {
  gallery_delete?: Gallery_Key | null;
}

export interface DeleteGalleryVariables {
  id: UUIDString;
}

export interface DeletePhotoData {
  photo_delete?: Photo_Key | null;
}

export interface DeletePhotoVariables {
  id: UUIDString;
}

export interface DeleteUserData {
  user_delete?: User_Key | null;
}

export interface Gallery_Key {
  id: UUIDString;
  __typename?: 'Gallery_Key';
}

export interface GetBookingData {
  booking?: {
    bookingDate: DateString;
    status: string;
  };
}

export interface GetBookingVariables {
  id: UUIDString;
}

export interface GetCurrentUserData {
  user?: {
    email: string;
    name?: string | null;
    role: string;
  };
}

export interface GetGalleryData {
  gallery?: {
    title: string;
    description?: string | null;
    eventDate?: DateString | null;
  };
}

export interface GetGalleryVariables {
  id: UUIDString;
}

export interface GetPhotoData {
  photo?: {
    imageUrl: string;
    caption?: string | null;
  };
}

export interface GetPhotoVariables {
  id: UUIDString;
}

export interface ListAllUsersData {
  users: ({
    name?: string | null;
    role: string;
    avatarUrl?: string | null;
  })[];
}

export interface ListCommentsData {
  comments: ({
    text: string;
    createdAt: TimestampString;
  })[];
}

export interface ListCommentsVariables {
  photoId: UUIDString;
}

export interface ListGalleriesData {
  galleries: ({
    title: string;
    status: string;
  })[];
}

export interface ListMyBookingsData {
  bookings: ({
    bookingDate: DateString;
    status: string;
  })[];
}

export interface ListPhotosByGalleryData {
  photos: ({
    imageUrl: string;
  })[];
}

export interface ListPhotosByGalleryVariables {
  galleryId: UUIDString;
}

export interface Photo_Key {
  id: UUIDString;
  __typename?: 'Photo_Key';
}

export interface UpdateBookingStatusData {
  booking_update?: Booking_Key | null;
}

export interface UpdateBookingStatusVariables {
  id: UUIDString;
  status: string;
}

export interface UpdateGalleryData {
  gallery_update?: Gallery_Key | null;
}

export interface UpdateGalleryVariables {
  id: UUIDString;
  title?: string | null;
}

export interface UpdatePhotoData {
  photo_update?: Photo_Key | null;
}

export interface UpdatePhotoVariables {
  id: UUIDString;
  caption?: string | null;
}

export interface UpdateUserData {
  user_update?: User_Key | null;
}

export interface UpdateUserVariables {
  name?: string | null;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<CreateUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<CreateUserData, undefined>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(): MutationPromise<CreateUserData, undefined>;
export function createUser(dc: DataConnect): MutationPromise<CreateUserData, undefined>;

interface UpdateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  operationName: string;
}
export const updateUserRef: UpdateUserRef;

export function updateUser(vars?: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;
export function updateUser(dc: DataConnect, vars?: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;

interface DeleteUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<DeleteUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<DeleteUserData, undefined>;
  operationName: string;
}
export const deleteUserRef: DeleteUserRef;

export function deleteUser(): MutationPromise<DeleteUserData, undefined>;
export function deleteUser(dc: DataConnect): MutationPromise<DeleteUserData, undefined>;

interface GetCurrentUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCurrentUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetCurrentUserData, undefined>;
  operationName: string;
}
export const getCurrentUserRef: GetCurrentUserRef;

export function getCurrentUser(options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;
export function getCurrentUser(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;

interface ListAllUsersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListAllUsersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListAllUsersData, undefined>;
  operationName: string;
}
export const listAllUsersRef: ListAllUsersRef;

export function listAllUsers(options?: ExecuteQueryOptions): QueryPromise<ListAllUsersData, undefined>;
export function listAllUsers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListAllUsersData, undefined>;

interface CreateGalleryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateGalleryVariables): MutationRef<CreateGalleryData, CreateGalleryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateGalleryVariables): MutationRef<CreateGalleryData, CreateGalleryVariables>;
  operationName: string;
}
export const createGalleryRef: CreateGalleryRef;

export function createGallery(vars: CreateGalleryVariables): MutationPromise<CreateGalleryData, CreateGalleryVariables>;
export function createGallery(dc: DataConnect, vars: CreateGalleryVariables): MutationPromise<CreateGalleryData, CreateGalleryVariables>;

interface UpdateGalleryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateGalleryVariables): MutationRef<UpdateGalleryData, UpdateGalleryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateGalleryVariables): MutationRef<UpdateGalleryData, UpdateGalleryVariables>;
  operationName: string;
}
export const updateGalleryRef: UpdateGalleryRef;

export function updateGallery(vars: UpdateGalleryVariables): MutationPromise<UpdateGalleryData, UpdateGalleryVariables>;
export function updateGallery(dc: DataConnect, vars: UpdateGalleryVariables): MutationPromise<UpdateGalleryData, UpdateGalleryVariables>;

interface DeleteGalleryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteGalleryVariables): MutationRef<DeleteGalleryData, DeleteGalleryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteGalleryVariables): MutationRef<DeleteGalleryData, DeleteGalleryVariables>;
  operationName: string;
}
export const deleteGalleryRef: DeleteGalleryRef;

export function deleteGallery(vars: DeleteGalleryVariables): MutationPromise<DeleteGalleryData, DeleteGalleryVariables>;
export function deleteGallery(dc: DataConnect, vars: DeleteGalleryVariables): MutationPromise<DeleteGalleryData, DeleteGalleryVariables>;

interface GetGalleryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetGalleryVariables): QueryRef<GetGalleryData, GetGalleryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetGalleryVariables): QueryRef<GetGalleryData, GetGalleryVariables>;
  operationName: string;
}
export const getGalleryRef: GetGalleryRef;

export function getGallery(vars: GetGalleryVariables, options?: ExecuteQueryOptions): QueryPromise<GetGalleryData, GetGalleryVariables>;
export function getGallery(dc: DataConnect, vars: GetGalleryVariables, options?: ExecuteQueryOptions): QueryPromise<GetGalleryData, GetGalleryVariables>;

interface ListGalleriesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListGalleriesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListGalleriesData, undefined>;
  operationName: string;
}
export const listGalleriesRef: ListGalleriesRef;

export function listGalleries(options?: ExecuteQueryOptions): QueryPromise<ListGalleriesData, undefined>;
export function listGalleries(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListGalleriesData, undefined>;

interface CreatePhotoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreatePhotoVariables): MutationRef<CreatePhotoData, CreatePhotoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreatePhotoVariables): MutationRef<CreatePhotoData, CreatePhotoVariables>;
  operationName: string;
}
export const createPhotoRef: CreatePhotoRef;

export function createPhoto(vars: CreatePhotoVariables): MutationPromise<CreatePhotoData, CreatePhotoVariables>;
export function createPhoto(dc: DataConnect, vars: CreatePhotoVariables): MutationPromise<CreatePhotoData, CreatePhotoVariables>;

interface UpdatePhotoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdatePhotoVariables): MutationRef<UpdatePhotoData, UpdatePhotoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdatePhotoVariables): MutationRef<UpdatePhotoData, UpdatePhotoVariables>;
  operationName: string;
}
export const updatePhotoRef: UpdatePhotoRef;

export function updatePhoto(vars: UpdatePhotoVariables): MutationPromise<UpdatePhotoData, UpdatePhotoVariables>;
export function updatePhoto(dc: DataConnect, vars: UpdatePhotoVariables): MutationPromise<UpdatePhotoData, UpdatePhotoVariables>;

interface DeletePhotoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeletePhotoVariables): MutationRef<DeletePhotoData, DeletePhotoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeletePhotoVariables): MutationRef<DeletePhotoData, DeletePhotoVariables>;
  operationName: string;
}
export const deletePhotoRef: DeletePhotoRef;

export function deletePhoto(vars: DeletePhotoVariables): MutationPromise<DeletePhotoData, DeletePhotoVariables>;
export function deletePhoto(dc: DataConnect, vars: DeletePhotoVariables): MutationPromise<DeletePhotoData, DeletePhotoVariables>;

interface GetPhotoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetPhotoVariables): QueryRef<GetPhotoData, GetPhotoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetPhotoVariables): QueryRef<GetPhotoData, GetPhotoVariables>;
  operationName: string;
}
export const getPhotoRef: GetPhotoRef;

export function getPhoto(vars: GetPhotoVariables, options?: ExecuteQueryOptions): QueryPromise<GetPhotoData, GetPhotoVariables>;
export function getPhoto(dc: DataConnect, vars: GetPhotoVariables, options?: ExecuteQueryOptions): QueryPromise<GetPhotoData, GetPhotoVariables>;

interface ListPhotosByGalleryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListPhotosByGalleryVariables): QueryRef<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListPhotosByGalleryVariables): QueryRef<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;
  operationName: string;
}
export const listPhotosByGalleryRef: ListPhotosByGalleryRef;

export function listPhotosByGallery(vars: ListPhotosByGalleryVariables, options?: ExecuteQueryOptions): QueryPromise<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;
export function listPhotosByGallery(dc: DataConnect, vars: ListPhotosByGalleryVariables, options?: ExecuteQueryOptions): QueryPromise<ListPhotosByGalleryData, ListPhotosByGalleryVariables>;

interface CreateCommentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCommentVariables): MutationRef<CreateCommentData, CreateCommentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCommentVariables): MutationRef<CreateCommentData, CreateCommentVariables>;
  operationName: string;
}
export const createCommentRef: CreateCommentRef;

export function createComment(vars: CreateCommentVariables): MutationPromise<CreateCommentData, CreateCommentVariables>;
export function createComment(dc: DataConnect, vars: CreateCommentVariables): MutationPromise<CreateCommentData, CreateCommentVariables>;

interface DeleteCommentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteCommentVariables): MutationRef<DeleteCommentData, DeleteCommentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteCommentVariables): MutationRef<DeleteCommentData, DeleteCommentVariables>;
  operationName: string;
}
export const deleteCommentRef: DeleteCommentRef;

export function deleteComment(vars: DeleteCommentVariables): MutationPromise<DeleteCommentData, DeleteCommentVariables>;
export function deleteComment(dc: DataConnect, vars: DeleteCommentVariables): MutationPromise<DeleteCommentData, DeleteCommentVariables>;

interface ListCommentsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListCommentsVariables): QueryRef<ListCommentsData, ListCommentsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListCommentsVariables): QueryRef<ListCommentsData, ListCommentsVariables>;
  operationName: string;
}
export const listCommentsRef: ListCommentsRef;

export function listComments(vars: ListCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCommentsData, ListCommentsVariables>;
export function listComments(dc: DataConnect, vars: ListCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCommentsData, ListCommentsVariables>;

interface CreateBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  operationName: string;
}
export const createBookingRef: CreateBookingRef;

export function createBooking(vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;
export function createBooking(dc: DataConnect, vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;

interface UpdateBookingStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateBookingStatusVariables): MutationRef<UpdateBookingStatusData, UpdateBookingStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateBookingStatusVariables): MutationRef<UpdateBookingStatusData, UpdateBookingStatusVariables>;
  operationName: string;
}
export const updateBookingStatusRef: UpdateBookingStatusRef;

export function updateBookingStatus(vars: UpdateBookingStatusVariables): MutationPromise<UpdateBookingStatusData, UpdateBookingStatusVariables>;
export function updateBookingStatus(dc: DataConnect, vars: UpdateBookingStatusVariables): MutationPromise<UpdateBookingStatusData, UpdateBookingStatusVariables>;

interface DeleteBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteBookingVariables): MutationRef<DeleteBookingData, DeleteBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteBookingVariables): MutationRef<DeleteBookingData, DeleteBookingVariables>;
  operationName: string;
}
export const deleteBookingRef: DeleteBookingRef;

export function deleteBooking(vars: DeleteBookingVariables): MutationPromise<DeleteBookingData, DeleteBookingVariables>;
export function deleteBooking(dc: DataConnect, vars: DeleteBookingVariables): MutationPromise<DeleteBookingData, DeleteBookingVariables>;

interface GetBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetBookingVariables): QueryRef<GetBookingData, GetBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetBookingVariables): QueryRef<GetBookingData, GetBookingVariables>;
  operationName: string;
}
export const getBookingRef: GetBookingRef;

export function getBooking(vars: GetBookingVariables, options?: ExecuteQueryOptions): QueryPromise<GetBookingData, GetBookingVariables>;
export function getBooking(dc: DataConnect, vars: GetBookingVariables, options?: ExecuteQueryOptions): QueryPromise<GetBookingData, GetBookingVariables>;

interface ListMyBookingsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyBookingsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyBookingsData, undefined>;
  operationName: string;
}
export const listMyBookingsRef: ListMyBookingsRef;

export function listMyBookings(options?: ExecuteQueryOptions): QueryPromise<ListMyBookingsData, undefined>;
export function listMyBookings(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyBookingsData, undefined>;

