using CoursePlatform.Domain.Entities;

namespace CoursePlatform.Application.Interfaces;

public interface ICourseRepository : IBaseRepository<Course>
{
    Task<IEnumerable<Course>> GetCoursesWithLessonsAsync();
    Task<Course?> GetCourseWithLessonsByIdAsync(Guid id);
}