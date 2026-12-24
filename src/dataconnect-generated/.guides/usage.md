# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useCreateUser, useUpdateUser, useDeleteUser, useGetCurrentUser, useListAllUsers, useCreateGallery, useUpdateGallery, useDeleteGallery, useGetGallery, useListGalleries } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useCreateUser();

const { data, isPending, isSuccess, isError, error } = useUpdateUser(updateUserVars);

const { data, isPending, isSuccess, isError, error } = useDeleteUser();

const { data, isPending, isSuccess, isError, error } = useGetCurrentUser();

const { data, isPending, isSuccess, isError, error } = useListAllUsers();

const { data, isPending, isSuccess, isError, error } = useCreateGallery(createGalleryVars);

const { data, isPending, isSuccess, isError, error } = useUpdateGallery(updateGalleryVars);

const { data, isPending, isSuccess, isError, error } = useDeleteGallery(deleteGalleryVars);

const { data, isPending, isSuccess, isError, error } = useGetGallery(getGalleryVars);

const { data, isPending, isSuccess, isError, error } = useListGalleries();

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createUser, updateUser, deleteUser, getCurrentUser, listAllUsers, createGallery, updateGallery, deleteGallery, getGallery, listGalleries } from '@dataconnect/generated';


// Operation CreateUser: 
const { data } = await CreateUser(dataConnect);

// Operation UpdateUser:  For variables, look at type UpdateUserVars in ../index.d.ts
const { data } = await UpdateUser(dataConnect, updateUserVars);

// Operation DeleteUser: 
const { data } = await DeleteUser(dataConnect);

// Operation GetCurrentUser: 
const { data } = await GetCurrentUser(dataConnect);

// Operation ListAllUsers: 
const { data } = await ListAllUsers(dataConnect);

// Operation CreateGallery:  For variables, look at type CreateGalleryVars in ../index.d.ts
const { data } = await CreateGallery(dataConnect, createGalleryVars);

// Operation UpdateGallery:  For variables, look at type UpdateGalleryVars in ../index.d.ts
const { data } = await UpdateGallery(dataConnect, updateGalleryVars);

// Operation DeleteGallery:  For variables, look at type DeleteGalleryVars in ../index.d.ts
const { data } = await DeleteGallery(dataConnect, deleteGalleryVars);

// Operation GetGallery:  For variables, look at type GetGalleryVars in ../index.d.ts
const { data } = await GetGallery(dataConnect, getGalleryVars);

// Operation ListGalleries: 
const { data } = await ListGalleries(dataConnect);


```