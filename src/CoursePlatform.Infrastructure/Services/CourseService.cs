using CoursePlatform.Application.DTOs;
using CoursePlatform.Application.Interfaces;
using CoursePlatform.Domain.Entities;
using CoursePlatform.Domain.Enums;

namespace CoursePlatform.Infrastructure.Services;

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courseRepository;
    private readonly ILessonRepository _lessonRepository;

    public CourseService(
        ICourseRepository courseRepository,
        ILessonRepository lessonRepository)
    {
        _courseRepository = courseRepository;
        _lessonRepository = lessonRepository;
    }

    public async Task<CourseDto> CreateCourseAsync(CreateCourseDto createCourseDto)
    {
        var course = new Course
        {
            Title = createCourseDto.Title,
            Status = createCourseDto.Status
        };

        var createdCourse = await _courseRepository.AddAsync(course);

        return MapToDto(createdCourse);
    }

    public async Task<CourseDto> UpdateCourseAsync(Guid id, UpdateCourseDto updateCourseDto)
    {
        var course = await _courseRepository.GetByIdAsync(id);

        if (course == null)
        {
            throw new InvalidOperationException("Curso no encontrado");
        }

        course.Title = updateCourseDto.Title;
        course.Status = updateCourseDto.Status;

        await _courseRepository.UpdateAsync(course);

        return MapToDto(course);
    }

    public async Task<CourseDto> PublishCourseAsync(Guid id)
    {
        var course = await _courseRepository.GetCourseWithLessonsByIdAsync(id);

        if (course == null)
        {
            throw new InvalidOperationException("Curso no encontrado");
        }

        var activeLessons = course.Lessons.Where(l => !l.IsDeleted).ToList();
        
        if (activeLessons.Count == 0)
        {
            throw new InvalidOperationException(
                "No se puede publicar un curso sin lecciones activas. El curso debe tener al menos una lección.");
        }

        course.Status = CourseStatus.Published;
        await _courseRepository.UpdateAsync(course);

        return MapToDto(course);
    }

    public async Task<CourseSummaryDto> GetCourseSummaryAsync(Guid id)
    {
        var course = await _courseRepository.GetCourseWithLessonsByIdAsync(id);

        if (course == null)
        {
            throw new InvalidOperationException("Curso no encontrado");
        }

        var activeLessons = course.Lessons.Where(l => !l.IsDeleted).ToList();

        return new CourseSummaryDto
        {
            Id = course.Id,
            Title = course.Title,
            Status = course.Status,
            TotalLessons = activeLessons.Count,
            LastModified = course.UpdatedAt,
            CreatedAt = course.CreatedAt
        };
    }

    public async Task DeleteCourseAsync(Guid id)
    {
        var course = await _courseRepository.GetByIdAsync(id);

        if (course == null)
        {
            throw new InvalidOperationException("Curso no encontrado");
        }

        await _courseRepository.DeleteAsync(id);
    }

    private static CourseDto MapToDto(Course course)
    {
        return new CourseDto
        {
            Id = course.Id,
            Title = course.Title,
            Status = course.Status,
            CreatedAt = course.CreatedAt,
            UpdatedAt = course.UpdatedAt
        };
    }
}