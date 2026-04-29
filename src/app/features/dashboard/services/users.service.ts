import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { User } from '../models/user.model';

const USERS_API_URL = 'https://jsonplaceholder.typicode.com/users';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  constructor(private readonly http: HttpClient) {}

  getUsers(searchTerm = ''): Observable<User[]> {
    const term = searchTerm.trim();
    let params = new HttpParams().set('_ts', Date.now().toString());
    if (term) {
      params = params.set('q', term);
    }

    return this.http.get<User[] | null>(USERS_API_URL, { params }).pipe(
      map((users) => (Array.isArray(users) ? users : []))
    );
  }

  updateUser(user: User): Observable<User> {
    return this.http.put<User>(`${USERS_API_URL}/${user.id}`, user);
  }

  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${USERS_API_URL}/${userId}`);
  }

  addUser(user: User): Observable<User> {
    return this.http.post<User>(USERS_API_URL, user);
  }
}
